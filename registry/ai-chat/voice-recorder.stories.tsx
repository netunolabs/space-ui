import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import {
  expect,
  fireEvent,
  fn,
  screen,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import { Toaster } from "@/components/ui/toast"

import { Composer } from "./composer"
import { ComposerMenu } from "./composer-menu"
import { type ModelOption, ModelPicker } from "./model-picker"
import { SendButton } from "./send-button"
import {
  RecordingBar,
  type RecordingState,
  TranscriptionError,
  VoiceButton,
  type VoiceButtonProps,
} from "./voice-recorder"

const LABEL = "Message to Paid media"
const PLACEHOLDER =
  "Ask Paid media for something. Use @ to mention campaigns and posts"

const models: ModelOption[] = [
  { value: "opus-5.5", name: "Opus 5.5" },
  { value: "sonnet-4.6", name: "Sonnet 4.6" },
]

/* Fixed levels so the screenshot doesn't change; in the app they come from the microphone every frame. */
const levels = Array.from({ length: 140 }, (_, index) => {
  const voice = Math.abs(Math.sin(index * 0.9) * Math.sin(index * 0.23))
  return index % 23 < 4 ? 0.05 : 0.18 + voice * 0.82
})

type DemoArgs = VoiceButtonProps & {
  onCancel?: () => void
  onStop?: () => void
  onSend?: () => void
  onRetry?: () => void
  onDownload?: () => void
  onDiscard?: () => void
  autoFocus?: boolean
}

/* On the docs page the bars mount together: none takes focus, or the page would scroll to the last one. */
const barFocus = (args: DemoArgs, { viewMode }: { viewMode: string }) =>
  args.autoFocus ?? viewMode !== "docs"

const voiceArgs = ({
  status,
  warning,
  primary,
  touch,
  onStart,
  onPreferences,
}: DemoArgs) => ({ status, warning, primary, touch, onStart, onPreferences })

type FrameProps = {
  end: React.ReactNode
  overlay?: React.ReactNode
  notice?: React.ReactNode
  touch?: boolean
}

/* The microphone in its place: in the composer's action row, next to send. */
function Frame({ end, overlay, notice, touch }: FrameProps) {
  return (
    <Composer
      label={LABEL}
      placeholder={touch ? "Ask Paid media for something" : PLACEHOLDER}
      shortcut={null}
      touch={touch}
      onCollapse={touch ? undefined : () => {}}
      start={
        <>
          <ComposerMenu touch={touch} />
          <ModelPicker models={models} touch={touch} />
        </>
      }
      end={end}
      overlay={overlay}
      notice={notice}
    />
  )
}

const meta = {
  title: "AI Chat/Composer/Microphone and recording",
  component: VoiceButton,
  tags: ["autodocs"],
  args: {
    onStart: fn(),
    onPreferences: fn(),
    onCancel: fn(),
    onStop: fn(),
    onSend: fn(),
    onRetry: fn(),
    onDownload: fn(),
    onDiscard: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[min(728px,calc(100vw-2rem))] pt-20 pb-6">
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <Frame
      end={
        <>
          <VoiceButton {...voiceArgs(args)} />
          <SendButton hasDraft={false} />
        </>
      }
    />
  ),
} satisfies Meta<DemoArgs>

export default meta
type Story = StoryObj<typeof meta>

const mic = () => screen.getByRole("button", { name: "Dictate" })

const tooltipSays = async (text: string) => {
  const tip = await screen.findByRole("tooltip", { name: text })
  await waitFor(() => expect(tip).toBeVisible())
}

const liveRegion = (canvasElement: HTMLElement) =>
  canvasElement.querySelector("[data-slot=composer-live]") as HTMLElement

/* A click starts dictation; right-click and Shift+F10 open the microphone preferences. */
export const Idle: Story = {
  name: "Stopped",
  play: async ({ args }) => {
    await expect(mic()).toHaveAttribute("data-slot", "voice-button")
    await userEvent.click(mic())
    await expect(args.onStart).toHaveBeenCalledOnce()
    fireEvent.contextMenu(mic())
    await expect(args.onPreferences).toHaveBeenCalledOnce()
    mic().focus()
    await userEvent.keyboard("{Shift>}{F10}{/Shift}")
    await expect(args.onPreferences).toHaveBeenCalledTimes(2)
    mic().blur()
    await userEvent.unhover(mic())
    await userEvent.hover(mic())
    await tooltipSays("Dictate · right-click to choose the microphone")
  },
}

/* Disabled but still in the Tab order: the tooltip says why, and a click does nothing. */
export const Unsupported: Story = {
  name: "Unsupported (disabled)",
  args: { status: "unsupported" },
  play: async ({ args }) => {
    await expect(mic()).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(mic())
    fireEvent.contextMenu(mic())
    await expect(args.onStart).not.toHaveBeenCalled()
    await expect(args.onPreferences).not.toHaveBeenCalled()
    await userEvent.unhover(mic())
    await userEvent.hover(mic())
    await tooltipSays("The browser doesn't allow the microphone here")
  },
}

/* The warning badge sits in the corner; the tooltip shows on keyboard focus, and dictating still works. */
export const Warning: Story = {
  name: "Notice (no audio)",
  args: { status: "warning" },
  play: async ({ args }) => {
    mic().focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onStart).toHaveBeenCalledOnce()
    screen.getByRole("button", { name: "Send" }).focus()
    await userEvent.tab({ shift: true })
    await expect(mic()).toHaveFocus()
    await tooltipSays(
      "We heard nothing in the last dictation. Check the microphone",
    )
  },
}

const recordingRender =
  (state: RecordingState, elapsed: number) =>
  (args: DemoArgs, context: { viewMode: string }) => (
    <Frame
      end={
        <>
          <VoiceButton {...voiceArgs(args)} />
          <SendButton hasDraft={false} />
        </>
      }
      overlay={
        <RecordingBar
          state={state}
          levels={levels}
          elapsed={elapsed}
          autoFocus={barFocus(args, context)}
          onCancel={args.onCancel}
          onStop={args.onStop}
          onSend={args.onSend}
        />
      }
    />
  )

/* The bar covers the actions, which go inert; Esc cancels, stop puts in the draft, the arrow sends. */
export const Recording: Story = {
  name: "Recording (live wave)",
  render: recordingRender("recording", 43),
  play: async ({ args, canvasElement }) => {
    const bar = screen.getByRole("group", { name: "Recording" })
    await waitFor(() => expect(within(bar).getByText("0:43")).toBeVisible())
    await waitFor(() =>
      expect(liveRegion(canvasElement)).toHaveTextContent("Recording"),
    )
    await expect(mic().closest("[inert]")).not.toBeNull()
    const stop = within(bar).getByRole("button", {
      name: "Stop and put in the draft",
    })
    await waitFor(() => expect(stop).toHaveFocus())
    await userEvent.keyboard("{Escape}")
    await expect(args.onCancel).toHaveBeenCalledOnce()
    await userEvent.click(stop)
    await expect(args.onStop).toHaveBeenCalledOnce()
    await userEvent.click(within(bar).getByRole("button", { name: "Send" }))
    await expect(args.onSend).toHaveBeenCalledOnce()
    await userEvent.click(
      within(bar).getByRole("button", { name: "Cancel recording" }),
    )
    await expect(args.onCancel).toHaveBeenCalledTimes(2)
    stop.blur()
  },
}

/* A bar that mounts recording (restored state) with autoFocus={false} leaves focus in the editor, also once it transcribes. */
export const RestoredRecording: Story = {
  name: "Already recording, without taking focus",
  args: { autoFocus: false },
  render: function Render(args) {
    const [state, setState] = React.useState<RecordingState>("recording")
    return (
      <Frame
        end={
          <>
            <VoiceButton {...voiceArgs(args)} />
            <SendButton hasDraft={false} />
          </>
        }
        overlay={
          <RecordingBar
            state={state}
            levels={levels}
            elapsed={43}
            autoFocus={args.autoFocus}
            onCancel={args.onCancel}
            onStop={() => {
              args.onStop?.()
              setState("transcribing")
            }}
          />
        }
      />
    )
  },
  play: async ({ args }) => {
    const bar = screen.getByRole("group", { name: "Recording" })
    await waitFor(() => expect(within(bar).getByText("0:43")).toBeVisible())
    await expect(bar).not.toContainElement(
      document.activeElement as HTMLElement | null,
    )
    const editor = screen.getByRole("textbox", { name: LABEL })
    await userEvent.click(editor)
    await userEvent.click(
      within(bar).getByRole("button", { name: "Stop and put in the draft" }),
    )
    await expect(args.onStop).toHaveBeenCalledOnce()
    await expect(
      within(bar).getByRole("button", {
        name: "Transcribing to the draft",
      }),
    ).toHaveAttribute("aria-busy", "true")
    await expect(editor).toHaveFocus()
    await userEvent.unhover(bar)
  },
}

/* Under 1 s doesn't become text: it shows a toast and cancels. */
export const TooShort: Story = {
  name: "Recording too short",
  decorators: [
    (Story) => (
      <>
        <Story />
        <Toaster />
      </>
    ),
  ],
  render: recordingRender("recording", 0.6),
  play: async ({ args }) => {
    await userEvent.click(
      screen.getByRole("button", { name: "Stop and put in the draft" }),
    )
    await expect(args.onStop).not.toHaveBeenCalled()
    await expect(args.onCancel).toHaveBeenCalledOnce()
    await waitFor(() => {
      const shown = screen.getAllByText("Recording too short (minimum 1 s)")
      expect(
        shown.some((node) => node.checkVisibility({ opacityProperty: true })),
      ).toBe(true)
    })
  },
}

/* The screenshot is taken after the bar finishes entering (`both` keeps it in the list, already still). */
const settled = (element: Element) =>
  waitFor(() =>
    expect(
      element
        .getAnimations()
        .filter((motion) => motion.playState === "running"),
    ).toHaveLength(0),
  )

/* The wave freezes under the shine; stop spins, send waits and focus goes to cancel. */
export const TranscribingToDraft: Story = {
  name: "Transcribing to the draft",
  render: recordingRender("transcribing", 14),
  play: async ({ args, canvasElement }) => {
    const bar = screen.getByRole("group", { name: "Recording" })
    const stop = within(bar).getByRole("button", {
      name: "Transcribing to the draft",
    })
    await expect(stop).toHaveAttribute("aria-busy", "true")
    const cancel = within(bar).getByRole("button", {
      name: "Cancel transcription",
    })
    await waitFor(() => expect(cancel).toHaveFocus())
    const send = within(bar).getByRole("button", { name: "Send" })
    await expect(send).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(send)
    await expect(args.onSend).not.toHaveBeenCalled()
    await userEvent.unhover(send)
    await waitFor(() =>
      expect(liveRegion(canvasElement)).toHaveTextContent("Transcribing"),
    )
    await userEvent.click(cancel)
    await expect(args.onCancel).toHaveBeenCalledOnce()
    await userEvent.unhover(cancel)
    cancel.blur()
  },
}

export const TranscribingToSend: Story = {
  name: "Transcribing to send",
  render: recordingRender("sending", 14),
  play: async ({ args }) => {
    const bar = screen.getByRole("group", { name: "Recording" })
    await expect(
      within(bar).getByRole("button", { name: "Transcribing to send" }),
    ).toHaveAttribute("aria-busy", "true")
    const stop = within(bar).getByRole("button", {
      name: "Stop and put in the draft",
    })
    await expect(stop).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(stop)
    await expect(args.onStop).not.toHaveBeenCalled()
    await userEvent.unhover(stop)
    await settled(bar)
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* The recording is kept above the editor: try again, download the audio or discard. */
export const Failed: Story = {
  name: "Transcription failed (recording kept)",
  render: (args) => (
    <Frame
      end={
        <>
          <VoiceButton {...voiceArgs(args)} />
          <SendButton hasDraft={false} />
        </>
      }
      notice={
        <TranscriptionError
          reason="unstable network"
          onRetry={args.onRetry}
          onDownload={args.onDownload}
          onDiscard={args.onDiscard}
        />
      }
    />
  ),
  play: async ({ args, canvas }) => {
    const alert = canvas.getByRole("alert")
    await expect(alert).toHaveTextContent(
      "Couldn't transcribe · unstable network",
    )
    const retry = within(alert).getByRole("button", { name: "Try again" })
    await userEvent.click(retry)
    await expect(args.onRetry).toHaveBeenCalledOnce()
    await userEvent.click(
      within(alert).getByRole("button", { name: "Download the audio" }),
    )
    await expect(args.onDownload).toHaveBeenCalledOnce()
    const discard = within(alert).getByRole("button", {
      name: "Discard the recording",
    })
    await userEvent.click(discard)
    await expect(args.onDiscard).toHaveBeenCalledOnce()
    await userEvent.unhover(discard)
    discard.blur()
  },
}

/* On mobile, with an empty draft, the microphone takes the place of send: the primary color, 40px. */
export const MobilePrimary: Story = {
  name: "Main button on mobile (empty draft)",
  args: { primary: true, touch: true },
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  render: (args) => <Frame touch end={<VoiceButton {...voiceArgs(args)} />} />,
  play: async ({ args, canvasElement }) => {
    const button = mic()
    await expect(button.getBoundingClientRect().width).toBe(40)
    await expect(button).toHaveAttribute("data-variant", "default")
    const box = canvasElement.querySelector("[data-slot=composer]") as Element
    await expect(box.getBoundingClientRect().height).toBe(116)
    await userEvent.click(button)
    await expect(args.onStart).toHaveBeenCalledOnce()
    await expect(screen.queryByRole("button", { name: "Send" })).toBeNull()
  },
}

type DictationArgs = Pick<DemoArgs, "onCancel" | "onStop">

/* The app drives the bar by state: Esc cancels even with focus in the editor, and focus returns to the editor. */
function Dictation({ onCancel, onStop }: DictationArgs) {
  const [recording, setRecording] = React.useState(false)
  return (
    <Frame
      end={
        <>
          <VoiceButton onStart={() => setRecording(true)} />
          <SendButton hasDraft={false} />
        </>
      }
      overlay={
        recording && (
          <RecordingBar
            levels={levels}
            elapsed={12}
            onCancel={() => {
              onCancel?.()
              setRecording(false)
            }}
            onStop={() => {
              onStop?.()
              setRecording(false)
            }}
          />
        )
      }
    />
  )
}

export const Dictate: Story = {
  name: "Dictate from the composer",
  render: (args) => <Dictation onCancel={args.onCancel} onStop={args.onStop} />,
  play: async ({ args }) => {
    const editor = screen.getByRole("textbox", { name: LABEL })
    await userEvent.click(editor)
    await userEvent.click(mic())
    const bar = await screen.findByRole("group", { name: "Recording" })
    const stop = within(bar).getByRole("button", {
      name: "Stop and put in the draft",
    })
    await waitFor(() => expect(stop).toHaveFocus())
    await userEvent.click(editor)
    await userEvent.keyboard("{Escape}")
    await expect(args.onCancel).toHaveBeenCalledOnce()
    await waitFor(() =>
      expect(screen.queryByRole("group", { name: "Recording" })).toBeNull(),
    )
    await expect(editor).toHaveFocus()
    await userEvent.click(mic())
    await userEvent.click(
      await screen.findByRole("button", { name: "Stop and put in the draft" }),
    )
    await expect(args.onStop).toHaveBeenCalledOnce()
    await waitFor(() => expect(editor).toHaveFocus())
  },
}
