import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, spyOn, userEvent, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"

import { AgentMessage, AgentMessageActions } from "./agent-message"
import { NextStepSuggestions } from "./next-step-suggestions"
import { FeedbackThumbs, ResponseFeedback } from "./response-feedback"

const DONE =
  "Done: the 3 captions are in the carousel draft, and the cover is already the right size for the feed."

const SUGGESTIONS = [
  "Generate 3 variations of the image",
  "Schedule for Friday at 18:00",
  "See the result by audience",
]

/* The real reply with the bar; while it writes, the bar's strip is reserved. */
function Reply({
  text = DONE,
  bar = true,
  children,
}: {
  text?: string
  bar?: boolean
  children?: React.ReactNode
}) {
  return (
    <div className="w-[min(792px,calc(100vw-2rem))] p-4">
      <ResponseFeedback>
        <AgentMessage
          agentName="Community manager"
          streaming={!bar}
          actions={
            <AgentMessageActions
              text={text}
              reveal="always"
              time="2026-12-10T14:32:00-03:00"
              now="2026-12-10T14:40:00-03:00"
              onRetry={() => {}}
              onRetryWith={() => {}}
              feedback={<FeedbackThumbs />}
              plainText={text}
            />
          }
        >
          <p>{text}</p>
        </AgentMessage>
      </ResponseFeedback>
      {children}
    </div>
  )
}

const meta = {
  title: "AI Chat/Messages/Next step suggestions",
  component: NextStepSuggestions,
  tags: ["autodocs"],
  args: {
    suggestions: SUGGESTIONS,
    onSelect: fn(),
    onOpenChange: fn(),
  },
  render: (args) => (
    <Reply>
      <NextStepSuggestions {...args} />
    </Reply>
  ),
} satisfies Meta<typeof NextStepSuggestions>

export default meta
type Story = StoryObj<typeof meta>

const group = () => document.querySelector("[data-slot=next-step-suggestions]")
const announcer = () =>
  document.querySelector("[data-slot=next-step-announcer]") as HTMLElement

/* The capture is taken after the entrance: each chip has finished rising. */
const entered = async () => {
  await waitFor(() => expect(group()).not.toBeNull())
  await Promise.all(
    group()
      ?.getAnimations({ subtree: true })
      .map((tween) => tween.finished) ?? [],
  )
}

/* While the turn writes, nothing shows, not even the announcement. */
export const WhileStreaming: Story = {
  name: "Hidden while the agent writes",
  args: { streaming: true },
  render: (args) => (
    <Reply
      bar={false}
      text="Done: the 3 captions are in the carousel draft, and the cover is already"
    >
      <NextStepSuggestions {...args} />
    </Reply>
  ),
  play: async ({ canvasElement }) => {
    await expect(group()).toBeNull()
    await expect(
      canvasElement.querySelector("[data-slot=next-step-announcer]"),
    ).toBeEmptyDOMElement()
  },
}

/* The turn ends, the row rises 4px and the screen reader hears how many there are. Up to three. */
export const Visible: Story = {
  name: "Visible at the end of the turn",
  args: { suggestions: [...SUGGESTIONS, "Duplicate for TikTok"] },
  render: function Render(args) {
    const [streaming, setStreaming] = React.useState(true)
    React.useEffect(() => {
      const timer = window.setTimeout(() => setStreaming(false), 60)
      return () => window.clearTimeout(timer)
    }, [])
    return (
      <Reply>
        <NextStepSuggestions {...args} streaming={streaming} />
      </Reply>
    )
  },
  play: async ({ args, canvas, canvasElement }) => {
    await expect(group()).toBeNull()
    const row = await canvas.findByRole("group", {
      name: "Next step suggestions",
    })
    await expect(
      getComputedStyle(row.querySelector("button") as Element).animationName,
    ).toBe("rise")
    await entered()
    await waitFor(() =>
      expect(
        canvasElement.querySelector("[data-slot=next-step-announcer]"),
      ).toHaveTextContent("3 next step suggestions"),
    )
    const chips = canvas.getAllByRole("button", {
      name: /^(Generate|Schedule|See|View)/,
    })
    await expect(chips).toHaveLength(3)
    await expect(canvas.queryByText("Duplicate for TikTok")).toBeNull()
    await expect(
      chips[0].getAnimations().every((tween) => tween.playState === "finished"),
    ).toBe(true)
    await expect(chips[0].getBoundingClientRect().height).toBe(28)

    await userEvent.click(chips[0])
    await expect(args.onSelect).toHaveBeenLastCalledWith(SUGGESTIONS[0], {
      edit: false,
    })
    const user = userEvent.setup()
    await user.keyboard("{Shift>}")
    await user.click(chips[1])
    await user.keyboard("{/Shift}")
    await expect(args.onSelect).toHaveBeenLastCalledWith(SUGGESTIONS[1], {
      edit: true,
    })
    await expect(row).toBeVisible()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Tab reaches the suggestions after the action bar. The story forces the first chip's hover:
   `userEvent` does not turn on the CSS `:hover`. */
export const HoverAndFocus: Story = {
  name: "Hover and focus",
  args: { className: "[&>button:first-of-type]:bg-accent" },
  play: async ({ canvas }) => {
    await entered()
    const [first, second] = [0, 1].map((index) =>
      canvas.getByRole("button", { name: SUGGESTIONS[index] }),
    )
    const accent = getComputedStyle(first).backgroundColor
    await expect(accent).not.toBe(
      getComputedStyle(canvas.getByRole("button", { name: SUGGESTIONS[2] }))
        .backgroundColor,
    )
    canvas.getByRole("button", { name: "More actions" }).focus()
    await userEvent.tab()
    await expect(first).toHaveFocus()
    await userEvent.tab()
    await expect(second).toHaveFocus()
    await expect(getComputedStyle(second).boxShadow).toMatch(/rgb/)
    await expect(getComputedStyle(first).boxShadow).not.toMatch(/rgb/)
  },
}

/* While it sends, the spinner replaces the chip's icon and the others wait. */
export const Sending: Story = {
  name: "Sending (spinner in the chip)",
  args: { onSelect: fn(() => new Promise<void>(() => undefined)) },
  play: async ({ args, canvas }) => {
    await entered()
    const target = canvas.getByRole("button", { name: SUGGESTIONS[1] })
    await userEvent.click(target)
    await expect(args.onSelect).toHaveBeenCalledOnce()
    await expect(target).toHaveAttribute("data-busy")
    await expect(target).toHaveAttribute("aria-busy", "true")
    await expect(target).toHaveAttribute("aria-disabled", "true")
    await expect(target).toHaveFocus()
    await expect(target.querySelector("[data-slot=spinner]")).not.toBeNull()
    await waitFor(() =>
      expect(announcer()).toHaveTextContent(`Sending: ${SUGGESTIONS[1]}`),
    )
    await userEvent.click(target)
    await expect(args.onSelect).toHaveBeenCalledOnce()
    const other = canvas.getByRole("button", { name: SUGGESTIONS[0] })
    await expect(other).toHaveAttribute("aria-disabled", "true")
    await expect(getComputedStyle(other).pointerEvents).toBe("none")
    other.click()
    await expect(args.onSelect).toHaveBeenCalledOnce()
    await expect(
      canvas.getByRole("group", { name: "Next step suggestions" }),
    ).not.toHaveAttribute("aria-busy")
    target.blur()
  },
}

/* The send fails: the chip returns to normal, the screen reader hears it did not go and the console has no ui-sdk warning. */
export const SendFailed: Story = {
  name: "Send that fails",
  args: { onSelect: fn(() => Promise.reject(new Error("No connection"))) },
  play: async ({ canvas }) => {
    await entered()
    const warn = spyOn(console, "warn")
    const target = canvas.getByRole("button", { name: SUGGESTIONS[1] })
    await userEvent.click(target)
    await waitFor(() =>
      expect(announcer()).toHaveTextContent(`Couldn't send: ${SUGGESTIONS[1]}`),
    )
    await waitFor(() => expect(target).not.toHaveAttribute("aria-busy"))
    await expect(target).not.toHaveAttribute("data-busy")
    await expect(
      canvas.getByRole("button", { name: SUGGESTIONS[0] }),
    ).not.toHaveAttribute("aria-disabled")
    const failures = warn.mock.calls.filter(([message]) =>
      String(message).includes("an action failed"),
    )
    warn.mockRestore()
    await expect(failures).toHaveLength(0)
    target.blur()
  },
}

/* The X removes the row from the conversation; focus returns to the previous control, the action bar. */
export const Dismissed: Story = {
  name: "Dismissed",
  play: async ({ args, canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Dismiss suggestions" }),
    )
    await waitFor(() => expect(group()).toBeNull())
    await expect(args.onOpenChange).toHaveBeenCalledWith(false)
    const more = canvas.getByRole("button", { name: "More actions" })
    await expect(more).toHaveFocus()
    await waitFor(() =>
      expect(announcer()).toHaveTextContent("Suggestions dismissed"),
    )
    more.blur()
  },
}

const rowRef = React.createRef<HTMLFieldSetElement>()

/* With the app's ref on the row, the X still returns focus to the previous control. */
export const DismissedWithRef: Story = {
  name: "Dismissed, with the app's ref",
  render: (args) => (
    <Reply>
      <NextStepSuggestions ref={rowRef} {...args} />
    </Reply>
  ),
  play: async (context) => {
    await expect(rowRef.current).toBe(group())
    await Dismissed.play?.(context)
    await expect(rowRef.current).toBeNull()
  },
}

/* In a browser without `checkVisibility`, such as Safari before 17.4, the X still returns focus to the previous control. */
export const DismissedWithoutCheckVisibility: Story = {
  name: "Dismissed, without checkVisibility in the browser",
  play: async (context) => {
    const original = Element.prototype.checkVisibility
    Reflect.deleteProperty(Element.prototype, "checkVisibility")
    try {
      await Dismissed.play?.(context)
    } finally {
      Element.prototype.checkVisibility = original
    }
  },
}

/* Esc on a chip dismisses the whole row, and focus goes where the app asked. */
export const DismissedWithEscape: Story = {
  name: "Dismissed with Esc",
  render: function Render(args) {
    const composer = React.useRef<HTMLTextAreaElement>(null)
    return (
      <Reply>
        <NextStepSuggestions {...args} finalFocus={composer} />
        <textarea
          ref={composer}
          aria-label="Message"
          rows={1}
          className="mt-4 w-full rounded-lg border border-input px-2.5 py-1.5 text-sm"
        />
      </Reply>
    )
  },
  play: async ({ args, canvas }) => {
    canvas.getByRole("button", { name: SUGGESTIONS[2] }).focus()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(group()).toBeNull())
    await expect(args.onOpenChange).toHaveBeenCalledWith(false)
    const composer = canvas.getByRole("textbox", { name: "Message" })
    await expect(composer).toHaveFocus()
    await waitFor(() =>
      expect(announcer()).toHaveTextContent("Suggestions dismissed"),
    )
    composer.blur()
  },
}

/* The app keeps `open`: dismissing reports through `onOpenChange`, and reopening announces again. */
export const Controlled: Story = {
  name: "Controlled by the app",
  render: function Render(args) {
    const [open, setOpen] = React.useState(true)
    return (
      <Reply>
        <NextStepSuggestions
          {...args}
          open={open}
          onOpenChange={(next) => {
            args.onOpenChange?.(next)
            setOpen(next)
          }}
        />
        {!open && (
          <Button
            variant="ghost"
            size="sm"
            className="mt-2 ml-1"
            onClick={() => setOpen(true)}
          >
            Show the suggestions
          </Button>
        )}
      </Reply>
    )
  },
  play: async ({ args, canvas }) => {
    await waitFor(() =>
      expect(announcer()).toHaveTextContent("3 next step suggestions"),
    )
    await userEvent.click(
      canvas.getByRole("button", { name: "Dismiss suggestions" }),
    )
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false)
    await waitFor(() => expect(group()).toBeNull())
    await userEvent.click(
      canvas.getByRole("button", { name: "Show the suggestions" }),
    )
    await expect(
      await canvas.findByRole("group", { name: "Next step suggestions" }),
    ).toBeVisible()
    await waitFor(() =>
      expect(announcer()).toHaveTextContent("3 next step suggestions"),
    )
    await entered()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* The app closes the row when the person starts typing or when a new turn starts. */
export const HiddenWhileTyping: Story = {
  name: "They leave when the person types",
  render: function Render(args) {
    const [draft, setDraft] = React.useState("")
    return (
      <Reply>
        <NextStepSuggestions {...args} open={draft === ""} />
        <textarea
          aria-label="Message"
          rows={1}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          className="mt-4 w-full rounded-lg border border-input px-2.5 py-1.5 text-sm"
        />
      </Reply>
    )
  },
  play: async ({ canvas }) => {
    await entered()
    const composer = canvas.getByRole("textbox", { name: "Message" })
    await userEvent.type(composer, "Schedule")
    await waitFor(() => expect(group()).toBeNull())
    await expect(composer).toHaveFocus()
    await userEvent.clear(composer)
    await waitFor(() => expect(group()).not.toBeNull())
    composer.blur()
  },
}
