import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import { CollapsibleComposer, CompactComposer } from "./compact-composer"
import { Composer } from "./composer"
import { ComposerMenu } from "./composer-menu"
import { type ModelEffort, type ModelOption, ModelPicker } from "./model-picker"
import { SendButton } from "./send-button"
import { RecordingBar, VoiceButton } from "./voice-recorder"

const LABEL = "Message to Paid media"
const PLACEHOLDER =
  "Ask Paid media for something. Use @ to mention campaigns and posts"
const SHORT = "Ask Paid media a question"
const DRAFT = "Pause the ads with a CPA above $30 and show me what's left."

const models: ModelOption[] = [
  { value: "opus-5.5", name: "Opus 5.5" },
  { value: "sonnet-4.6", name: "Sonnet 4.6" },
]

const levels = Array.from({ length: 140 }, (_, index) => {
  const voice = Math.abs(Math.sin(index * 0.7) * Math.sin(index * 0.19))
  return index % 29 < 3 ? 0.05 : 0.2 + voice * 0.8
})

type DemoProps = {
  draft?: string
  conversation?: string
  defaultCollapsed?: boolean
  auto?: boolean
  touch?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
}

/* The draft and the model live here: the two modes swap entirely and keep no state. */
function Demo({ draft = "", touch, ...props }: DemoProps) {
  const [text, setText] = React.useState(draft)
  const [model, setModel] = React.useState("opus-5.5")
  const [effort, setEffort] = React.useState<ModelEffort>("medium")
  const hasDraft = text.trim() !== ""
  return (
    <CollapsibleComposer
      touch={touch}
      {...props}
      expanded={({ collapse }) => (
        <Composer
          label={LABEL}
          placeholder={PLACEHOLDER}
          value={text}
          onValueChange={setText}
          onCollapse={touch ? undefined : collapse}
          shortcut={null}
          touch={touch}
          start={
            <>
              <ComposerMenu touch={touch} />
              <ModelPicker
                models={models}
                value={model}
                onValueChange={setModel}
                effort={effort}
                onEffortChange={setEffort}
                touch={touch}
              />
            </>
          }
          end={
            <>
              <VoiceButton touch={touch} />
              <SendButton hasDraft={hasDraft} touch={touch} />
            </>
          }
        />
      )}
      compact={({ expand }) => (
        <CompactComposer
          label={LABEL}
          placeholder={SHORT}
          value={text}
          onValueChange={setText}
          onExpand={expand}
          touch={touch}
          end={
            touch && !hasDraft ? (
              <VoiceButton primary touch />
            ) : (
              <>
                <VoiceButton touch={touch} />
                <SendButton hasDraft={hasDraft} touch={touch} />
              </>
            )
          }
        />
      )}
    />
  )
}

const meta = {
  title: "AI Chat/Composer/Compact composer",
  subcomponents: { CollapsibleComposer, CompactComposer },
  tags: ["autodocs"],
  args: { onCollapsedChange: fn() },
  decorators: [
    (Story) => (
      <div className="w-[min(728px,calc(100vw-2rem))] pt-24 pb-6">
        <Story />
      </div>
    ),
  ],
  render: (args) => <Demo {...args} />,
} satisfies Meta<DemoProps>

export default meta
type Story = StoryObj<typeof meta>

const textarea = () => screen.queryByRole("textbox", { name: LABEL })
const isCompact = (canvasElement: HTMLElement) =>
  canvasElement
    .querySelector("[data-slot=collapsible-composer]")
    ?.hasAttribute("data-compact")

/* The screenshot is taken after the swap finishes animating. */
const settle = () =>
  waitFor(() => {
    const running = document
      .getAnimations()
      .filter(
        (motion) =>
          motion.playState === "running" &&
          motion.effect?.getTiming().iterations !== Infinity,
      )
    expect(running).toHaveLength(0)
  })

/* "Collapse" swaps to the compact one and moves focus to its field without opening it again; a click opens it. */
export const Open: Story = {
  name: "Open",
  play: async ({ args, canvasElement }) => {
    const collapse = screen.getByRole("button", { name: "Collapse" })
    await expect(collapse).toHaveAttribute("aria-expanded", "true")
    await userEvent.click(collapse)
    await expect(args.onCollapsedChange).toHaveBeenLastCalledWith(true)
    await waitFor(() => expect(isCompact(canvasElement)).toBe(true))
    const field = screen.getByRole("textbox", { name: LABEL })
    await expect(field.tagName).toBe("INPUT")
    await waitFor(() => expect(field).toHaveFocus())
    await expect(isCompact(canvasElement)).toBe(true)
    await settle()
    await userEvent.click(field)
    await expect(args.onCollapsedChange).toHaveBeenLastCalledWith(false)
    await waitFor(() => expect(textarea()?.tagName).toBe("TEXTAREA"))
    await waitFor(() => expect(textarea()).toHaveFocus())
    await userEvent.click(document.body)
    await settle()
  },
}

/* The draft stays in the compact one; pressing the microphone or send does not open the composer. */
export const CollapsedByPerson: Story = {
  name: "Collapsed by the person",
  args: { defaultCollapsed: true, draft: DRAFT },
  play: async ({ args, canvasElement }) => {
    await expect(isCompact(canvasElement)).toBe(true)
    await expect(screen.getByRole("textbox", { name: LABEL })).toHaveValue(
      DRAFT,
    )
    await userEvent.click(screen.getByRole("button", { name: "Dictate" }))
    await expect(isCompact(canvasElement)).toBe(true)
    await expect(screen.getByRole("button", { name: "Send" })).toBeEnabled()
    await expect(args.onCollapsedChange).not.toHaveBeenCalled()
  },
}

/* On phones, without focus, the 56px pill with the microphone; a tap waits for the keyboard (up to 350 ms) to open. */
export const MobileIdle: Story = {
  name: "Compact on a phone without focus",
  args: { touch: true },
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    await expect(isCompact(canvasElement)).toBe(true)
    const pill = canvasElement.querySelector<HTMLElement>(
      "[data-slot=compact-composer]",
    )
    await expect(pill?.offsetHeight).toBe(56)
    const mic = screen.getByRole("button", { name: "Dictate" })
    await expect(mic).toHaveAttribute("data-variant", "default")
    await userEvent.click(screen.getByRole("textbox", { name: LABEL }))
    await expect(isCompact(canvasElement)).toBe(true)
    await waitFor(() => expect(textarea()?.tagName).toBe("TEXTAREA"))
    await waitFor(() => expect(textarea()).toHaveFocus())
    await userEvent.click(document.body)
    await waitFor(() => expect(isCompact(canvasElement)).toBe(true))
    await settle()
  },
}

/* Up to 480px it compacts on its own; focus opens it, and leaving the composer goes back to compact. */
export const Narrow: Story = {
  name: "Compact for lack of space",
  decorators: [
    (Story) => (
      <div className="w-[480px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ args, canvasElement }) => {
    await expect(isCompact(canvasElement)).toBe(true)
    await userEvent.tab()
    await waitFor(() => expect(textarea()?.tagName).toBe("TEXTAREA"))
    await waitFor(() => expect(textarea()).toHaveFocus())
    await userEvent.keyboard("Hi")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(isCompact(canvasElement)).toBe(true))
    await expect(screen.getByRole("textbox", { name: LABEL })).toHaveValue("Hi")
    await expect(args.onCollapsedChange).not.toHaveBeenCalled()
    await userEvent.tab()
    await waitFor(() => expect(textarea()).toHaveFocus())
    await userEvent.clear(textarea() as HTMLElement)
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(isCompact(canvasElement)).toBe(true))
    await settle()
  },
}

/* A screen up to 416px tall (a phone on its side) also compacts, even with width to spare. */
export const Short: Story = {
  name: "Compact on a short screen",
  play: async ({ canvasElement }) => {
    await expect(isCompact(canvasElement)).toBe(false)
    const original = Object.getOwnPropertyDescriptor(window, "innerHeight")
    try {
      Object.defineProperty(window, "innerHeight", {
        configurable: true,
        value: 400,
      })
      window.dispatchEvent(new Event("resize"))
      await waitFor(() => expect(isCompact(canvasElement)).toBe(true))
    } finally {
      if (original) Object.defineProperty(window, "innerHeight", original)
    }
    await settle()
  },
}

function ConversationDemo(props: DemoProps) {
  const [conversation, setConversation] = React.useState(1)
  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        className="self-start rounded-md px-2 py-1 text-sm text-muted-foreground ring-1 ring-border"
        onClick={() => setConversation((current) => current + 1)}
      >
        New conversation
      </button>
      <Demo {...props} conversation={String(conversation)} />
    </div>
  )
}

/* The collapse belongs to the conversation: opening another one brings the full composer back. */
export const NewConversation: Story = {
  name: "New conversation reopens it",
  args: { defaultCollapsed: true },
  render: (args) => <ConversationDemo {...args} />,
  play: async ({ args, canvasElement }) => {
    await expect(isCompact(canvasElement)).toBe(true)
    await userEvent.click(
      screen.getByRole("button", { name: "New conversation" }),
    )
    await waitFor(() => expect(isCompact(canvasElement)).toBe(false))
    await expect(args.onCollapsedChange).toHaveBeenLastCalledWith(false)
    await settle()
  },
}

type RecordingArgs = { onCancel?: () => void; onStop?: () => void }

/* The recording bar covers the whole row; the field below goes inert and Esc cancels. */
export const Recording: StoryObj<RecordingArgs> = {
  name: "Recording in compact mode",
  args: { onCancel: fn(), onStop: fn() },
  render: (args) => (
    <CompactComposer
      label={LABEL}
      placeholder={SHORT}
      end={<SendButton hasDraft={false} />}
      overlay={
        <RecordingBar
          levels={levels}
          elapsed={38}
          onCancel={args.onCancel}
          onStop={args.onStop}
          className="rounded-xl px-3"
        />
      }
    />
  ),
  play: async ({ args, canvas }) => {
    const bar = canvas.getByRole("group", { name: "Recording" })
    await waitFor(() => expect(within(bar).getByText("0:38")).toBeVisible())
    await expect(await within(bar).findByText("Recording")).toBeInTheDocument()
    await expect(canvas.getByRole("textbox", { name: LABEL })).toHaveAttribute(
      "inert",
    )
    within(bar)
      .getByRole("button", { name: "Stop and put in the draft" })
      .focus()
    await userEvent.keyboard("{Escape}")
    await expect(args.onCancel).toHaveBeenCalledOnce()
    await userEvent.click(
      within(bar).getByRole("button", { name: "Stop and put in the draft" }),
    )
    await expect(args.onStop).toHaveBeenCalledOnce()
    await settle()
  },
}

type TouchArgs = { onExpand?: () => void }

const pause = (ms: number) => new Promise((done) => window.setTimeout(done, ms))

/* On touch, leaving the field before the keyboard comes up gives up on opening; keys pressed while waiting do not open again. */
export const TouchLeavesEarly: StoryObj<TouchArgs> = {
  name: "Tap that leaves before the keyboard",
  args: { onExpand: fn() },
  render: (args) => (
    <CompactComposer
      label={LABEL}
      placeholder={SHORT}
      touch
      onExpand={args.onExpand}
    />
  ),
  play: async ({ args, canvas }) => {
    const field = canvas.getByRole("textbox", { name: LABEL })
    field.focus()
    field.blur()
    await pause(450)
    await expect(args.onExpand).not.toHaveBeenCalled()
    field.focus()
    await userEvent.keyboard("abc")
    await waitFor(() => expect(args.onExpand).toHaveBeenCalledOnce())
    await pause(450)
    await expect(args.onExpand).toHaveBeenCalledOnce()
  },
}

function RecordingThenTap({ onExpand }: TouchArgs) {
  const [recording, setRecording] = React.useState(true)
  return (
    <CompactComposer
      label={LABEL}
      placeholder={SHORT}
      touch
      onExpand={onExpand}
      overlay={
        recording && (
          <button type="button" onClick={() => setRecording(false)}>
            Stop
          </button>
        )
      }
    />
  )
}

/* Recording ends and returns focus to the field without opening it; the next tap on it opens, like the first. */
export const TouchPressFocused: StoryObj<TouchArgs> = {
  name: "Tap on a field that already has focus",
  args: { onExpand: fn() },
  render: (args) => <RecordingThenTap {...args} />,
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Stop" }))
    const field = canvas.getByRole("textbox", { name: LABEL })
    await waitFor(() => expect(field).toHaveFocus())
    await pause(450)
    await expect(args.onExpand).not.toHaveBeenCalled()
    await userEvent.pointer({ keys: "[MouseLeft]", target: field })
    await waitFor(() => expect(args.onExpand).toHaveBeenCalledOnce())
    field.blur()
  },
}

type PointerArgs = { onPointerDown?: (event: React.PointerEvent) => void }

/* The app's onPointerDown runs along: a click on the frame still moves focus to the field. */
export const OwnPointerDown: StoryObj<PointerArgs> = {
  name: "With the app's onPointerDown",
  args: { onPointerDown: fn() },
  render: (args) => (
    <CompactComposer
      label={LABEL}
      placeholder={SHORT}
      onPointerDown={args.onPointerDown}
    />
  ),
  play: async ({ args, canvasElement, canvas }) => {
    const pill = canvasElement.querySelector(
      "[data-slot=compact-composer]",
    ) as HTMLElement
    await userEvent.pointer({ keys: "[MouseLeft]", target: pill })
    await expect(args.onPointerDown).toHaveBeenCalledOnce()
    await expect(canvas.getByRole("textbox", { name: LABEL })).toHaveFocus()
    canvas.getByRole("textbox", { name: LABEL }).blur()
  },
}
