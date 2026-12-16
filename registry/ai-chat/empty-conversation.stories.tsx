import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconBulb,
  IconChartBar,
  IconMessageCircle,
  IconPencil,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import { ShineText } from "./activity-motion"
import {
  type ConnectedAccount,
  EmptyConversation,
  type EmptyConversationSuggestion,
} from "./empty-conversation"
import { SceneComposerField } from "./fixtures/chat-scene"
import { withHover } from "./fixtures/css-state"

const SUGGESTIONS: EmptyConversationSuggestion[] = [
  {
    id: "weekly",
    icon: IconChartBar,
    title: "Weekly Instagram summary",
    hint: "Reach, saves and top 3 posts",
    prompt:
      "Weekly Instagram summary: reach, saves and the 3 posts that performed best.",
    requires: "Instagram",
  },
  {
    id: "comments",
    icon: IconMessageCircle,
    title: "Reply to pending comments",
    hint: "32 new since yesterday",
    prompt:
      "Reply to pending comments: there are 32 new ones since yesterday. Show me the replies before you publish.",
    requires: "Instagram",
  },
  {
    id: "ideas",
    icon: IconBulb,
    title: "Holiday post ideas",
    hint: "5 ideas with captions",
    prompt: "Holiday post ideas: 5 ideas, each with a caption and hashtags.",
  },
  {
    id: "review",
    icon: IconPencil,
    title: "Review a post caption",
    hint: "Paste the text or mention with @",
    prompt: "Review a post caption: ",
  },
]

const ACCOUNTS: ConnectedAccount[] = [
  { label: "@lumicosmetics on Instagram", platform: "Instagram" },
  { label: "Meta Ads", platform: "Meta Ads" },
]

const onSuggestionSelect = fn()
const onSuggestionSend = fn()
const onConnect = fn()
const onManageAccounts = fn()

type DemoProps = {
  width?: 360 | 640
  accounts?: ConnectedAccount[]
  loading?: boolean
  tall?: boolean
}

function Demo({
  width = 640,
  accounts = ACCOUNTS,
  loading,
  tall = false,
}: DemoProps) {
  const [value, setValue] = React.useState("")
  const [sent, setSent] = React.useState<string | null>(null)
  const input = React.useRef<HTMLTextAreaElement>(null)
  const fill = (suggestion: EmptyConversationSuggestion) => {
    onSuggestionSelect(suggestion)
    setValue(suggestion.prompt)
  }
  const send = (text: string) => {
    if (!text.trim()) return
    setSent(text.trim())
    setValue("")
  }
  const composer = (
    <SceneComposerField
      editorRef={input}
      label="Message to the Community manager"
      placeholder="Ask the Community manager for something…"
      value={value}
      working={sent !== null}
      onValueChange={setValue}
      onSend={send}
    />
  )
  return (
    <div
      data-testid="pane"
      className={`flex max-w-[calc(100vw-2rem)] flex-col rounded-xl bg-background ring-1 ring-border ${width === 360 ? "w-[360px]" : "w-[640px]"} ${tall ? "h-[640px]" : ""}`}
    >
      {sent === null ? (
        <EmptyConversation
          name="Community manager"
          description="Takes care of Lumi's Instagram: posts, comments and messages."
          suggestions={SUGGESTIONS}
          accounts={accounts}
          loading={loading}
          typing={value.trim().length > 0}
          composer={composer}
          composerRef={input}
          onSuggestionSelect={fill}
          onSuggestionSend={(suggestion) => {
            onSuggestionSend(suggestion)
            send(suggestion.prompt)
          }}
          onConnect={onConnect}
          onManageAccounts={onManageAccounts}
        />
      ) : (
        <div className="grid gap-5 px-4 pt-8 pb-4 text-sm">
          <p className="ml-auto w-fit max-w-[75%] rounded-[14px] bg-surface-recessed px-3.5 py-2 leading-[22px]">
            {sent}
          </p>
          <p className="flex min-h-7 items-center px-2">
            <ShineText>Working…</ShineText>
          </p>
          {composer}
        </div>
      )}
    </div>
  )
}

const backgroundOf = (element: Element) =>
  getComputedStyle(element).backgroundColor

/* Outside `waitFor`: the probe changes the DOM, and its observer would run the test again endlessly. */
function accentIn(canvasElement: HTMLElement) {
  const probe = document.createElement("span")
  probe.className = "bg-accent"
  canvasElement.append(probe)
  const accent = backgroundOf(probe)
  probe.remove()
  return accent
}

const TRANSPARENT = "rgba(0, 0, 0, 0)"

const meta = {
  title: "AI Chat/States/Empty conversation",
  component: EmptyConversation,
  tags: ["autodocs"],
  args: { name: "Community manager" },
} satisfies Meta<typeof EmptyConversation>

export default meta
type Story = StoryObj<typeof meta>

/* The agent introduces itself and offers 4 starting points based on the connected accounts; focus starts in the composer. */
export const WithAccounts: Story = {
  name: "With connected accounts",
  render: () => <Demo />,
  play: async ({ canvas, canvasElement }) => {
    const heading = canvas.getByRole("heading", {
      level: 1,
      name: "Community manager",
    })
    await waitFor(() => expect(heading).toBeVisible())
    await waitFor(() => expect(canvas.getByRole("textbox")).toHaveFocus())
    const list = canvas.getByRole("list", {
      name: "Suggestions to get started",
    })
    const buttons = Array.from(list.querySelectorAll("button"))
    await expect(buttons).toHaveLength(4)
    await expect(buttons[0]).toHaveAccessibleName(
      /^Weekly Instagram summary\s*Reach, saves and top 3 posts$/,
    )
    await expect(buttons[0]).toHaveAccessibleDescription(SUGGESTIONS[0].prompt)
    await expect(buttons.map((b) => b.tabIndex)).toEqual([0, -1, -1, -1])
    await expect(buttons[0].getBoundingClientRect().height).toBe(54)
    await expect(backgroundOf(buttons[0])).toBe(TRANSPARENT)
    const accent = accentIn(canvasElement)
    await withHover(buttons[0], () =>
      waitFor(() => expect(backgroundOf(buttons[0])).toBe(accent)),
    )
    await expect(
      getComputedStyle(list).gridTemplateColumns.split(" "),
    ).toHaveLength(2)
    await expect(
      canvas.getByText(/Connected: @lumicosmetics on Instagram, Meta Ads/),
    ).toBeVisible()
    const manage = canvas.getByRole("button", { name: "Manage" })
    await userEvent.click(manage)
    await expect(onManageAccounts).toHaveBeenCalled()
    manage.blur()
  },
}

/* Without accounts, the first suggestion connects and the ones that need data are locked and don't light up on hover (mobile, 360px). */
export const NoAccounts: Story = {
  name: "Without accounts (suggestions ask to connect)",
  render: () => <Demo width={360} accounts={[]} />,
  play: async ({ canvas, canvasElement }) => {
    const connect = canvas.getByRole("button", {
      name: /^Connect an account\s*Instagram, Facebook or Meta Ads$/,
    })
    const locked = canvas.getByRole("button", {
      name: /^Weekly Instagram summary\s*Needs Instagram$/,
    })
    await expect(locked).not.toHaveAccessibleDescription()
    await expect(locked).toHaveAttribute("aria-disabled", "true")
    await expect(canvas.getAllByText("Needs Instagram")).toHaveLength(2)
    await withHover(locked, async () => {
      await new Promise((resolve) => setTimeout(resolve, 200))
      await expect(backgroundOf(locked)).toBe(TRANSPARENT)
    })
    const accent = accentIn(canvasElement)
    await withHover(connect, () =>
      waitFor(() => expect(backgroundOf(connect)).toBe(accent)),
    )
    await userEvent.click(locked)
    await expect(onSuggestionSelect).not.toHaveBeenCalled()
    await userEvent.click(connect)
    await expect(onConnect).toHaveBeenCalledTimes(1)
    await expect(canvas.getByText(/No account connected yet/)).toBeVisible()
    connect.blur()
  },
}

/* Four 44px rows in place of the suggestions, with the name for the screen reader. */
export const Loading: Story = {
  name: "Suggestions loading",
  render: () => <Demo loading />,
  play: async ({ canvas }) => {
    const status = canvas.getByRole("status", { name: "Loading suggestions" })
    const bones = status.querySelectorAll("[data-slot=skeleton]")
    await expect(bones).toHaveLength(4)
    await expect(bones[0].getBoundingClientRect().height).toBe(44)
    await expect(canvas.queryByRole("list")).toBeNull()
  },
}

/* Enter fills the composer with the full request; back in the grid, one Tab enters it and the arrows move. */
export const FocusedSuggestion: Story = {
  name: "Focus on a suggestion",
  render: () => <Demo />,
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list")
    const [first, second, , fourth] = list.querySelectorAll("button")
    second.focus()
    await userEvent.keyboard("{Enter}")
    const input = canvas.getByRole<HTMLTextAreaElement>("textbox")
    await waitFor(() => expect(input).toHaveFocus())
    await expect(input).toHaveValue(SUGGESTIONS[1].prompt)
    await expect(input.selectionStart).toBe(SUGGESTIONS[1].prompt.length)
    await expect(onSuggestionSelect).toHaveBeenCalledWith(SUGGESTIONS[1])
    await userEvent.clear(input)
    await expect(list).not.toHaveAttribute("data-typing")
    await userEvent.tab({ shift: true })
    await expect(second).toHaveFocus()
    await userEvent.keyboard("{ArrowLeft}")
    await expect(first).toHaveFocus()
    await userEvent.keyboard("{ArrowRight}{ArrowDown}")
    await expect(fourth).toHaveFocus()
    await userEvent.keyboard("{ArrowUp}")
    await expect(second).toHaveFocus()
    await expect(second).toHaveAttribute("tabindex", "0")
    await expect(first).toHaveAttribute("tabindex", "-1")
  },
}

/* With text in the composer, the suggestions fade and the grid becomes one column on mobile. */
export const Typing: Story = {
  name: "Person typing (suggestions faded)",
  render: () => <Demo width={360} />,
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list")
    const input = canvas.getByRole<HTMLTextAreaElement>("textbox")
    await userEvent.click(input)
    await userEvent.type(
      input,
      "I want a holiday post focused on gifts for moms",
    )
    await expect(list).toHaveAttribute("data-typing")
    await expect(onSuggestionSelect).not.toHaveBeenCalled()
    const title = canvas.getByText(SUGGESTIONS[0].title)
    const muted = canvas.getByText(/^Takes care of Lumi's Instagram/)
    await expect(getComputedStyle(title).color).toBe(
      getComputedStyle(muted).color,
    )
    await expect(
      getComputedStyle(list).gridTemplateColumns.split(" "),
    ).toHaveLength(1)
    await expect(canvas.getByRole("button", { name: "Send" })).toBeEnabled()
  },
}

/* In a panel taller than the content, the column sits in the middle of the height. */
export const CenteredInTallPane: Story = {
  name: "Centered in a tall panel",
  render: () => <Demo tall />,
  play: async ({ canvas }) => {
    const pane = canvas.getByTestId("pane").getBoundingClientRect()
    const column = canvas
      .getByRole("heading", { level: 1 })
      .closest("[data-slot=empty-conversation]")
    if (!column) throw new Error("the empty conversation did not render")
    const box = column.getBoundingClientRect()
    await expect(box.top - pane.top).toBeGreaterThan(40)
    await expect(
      Math.abs(box.top - pane.top - (pane.bottom - box.bottom)),
    ).toBeLessThan(2)
  },
}

function FieldWithoutSelection() {
  const [value, setValue] = React.useState("")
  const field = React.useRef<HTMLInputElement>(null)
  return (
    <div className="w-[640px] max-w-[calc(100vw-2rem)] rounded-xl bg-background ring-1 ring-border">
      <EmptyConversation
        name="Community manager"
        suggestions={SUGGESTIONS.slice(2)}
        composer={
          <input
            ref={field}
            type="email"
            aria-label="Message to the Community manager"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            className="h-10 rounded-lg px-3 ring-1 ring-border"
          />
        }
        composerRef={field}
        autoFocusComposer={false}
        onSuggestionSelect={(suggestion) => setValue(suggestion.prompt)}
      />
    </div>
  )
}

/* In an input without selection, such as email or number, the suggestion focuses the field without throwing on the next frame. */
export const FieldWithoutTextSelection: Story = {
  name: "Composer field without text selection",
  render: () => <FieldWithoutSelection />,
  play: async ({ canvas }) => {
    const errors: unknown[] = []
    const record = (event: ErrorEvent) => errors.push(event.error)
    window.addEventListener("error", record)
    try {
      await userEvent.click(
        canvas.getByRole("button", { name: /^Holiday post ideas/ }),
      )
      const field = canvas.getByRole("textbox", {
        name: "Message to the Community manager",
      })
      await waitFor(() => expect(field).toHaveFocus())
      await new Promise((resolve) => requestAnimationFrame(resolve))
      await expect(errors).toEqual([])
    } finally {
      window.removeEventListener("error", record)
    }
  },
}

/* ⌘ Enter on a suggestion sends it: the empty state leaves, the conversation starts and focus stays in the composer. */
export const GoneAfterFirstMessage: Story = {
  name: "Disappears after the first message",
  render: () => <Demo width={360} />,
  play: async ({ canvas }) => {
    const [, comments] = canvas.getByRole("list").querySelectorAll("button")
    comments.focus()
    await userEvent.keyboard("{Control>}{Enter}{/Control}")
    await expect(onSuggestionSend).toHaveBeenCalledWith(SUGGESTIONS[1])
    await expect(canvas.queryByRole("heading")).toBeNull()
    await expect(canvas.getByText(SUGGESTIONS[1].prompt)).toBeVisible()
    await expect(canvas.getByRole("button", { name: "Stop" })).toBeVisible()
    await waitFor(() => expect(canvas.getByRole("textbox")).toHaveFocus())
  },
}
