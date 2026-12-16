import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { hydrateRoot, type Root } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { expect, fn, spyOn, userEvent, waitFor, within } from "storybook/test"

import {
  AudioAttachment,
  type AudioAttachmentHandle,
  AudioChip,
  AudioLimitNotice,
  AudioTimeLink,
} from "./audio-attachment"

function silentWav(seconds: number) {
  const rate = 8000
  const size = seconds * rate
  const view = new DataView(new ArrayBuffer(44 + size))
  const text = (offset: number, value: string) => {
    for (const [index, char] of [...value].entries())
      view.setUint8(offset + index, char.charCodeAt(0))
  }
  text(0, "RIFF")
  view.setUint32(4, 36 + size, true)
  text(8, "WAVEfmt ")
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, rate, true)
  view.setUint32(28, rate, true)
  view.setUint16(32, 1, true)
  view.setUint16(34, 8, true)
  text(36, "data")
  view.setUint32(40, size, true)
  new Uint8Array(view.buffer, 44).fill(128)
  return URL.createObjectURL(new Blob([view.buffer], { type: "audio/wav" }))
}

/* Chromium's play() fails in tests without a real gesture or with the page in the background; the play fakes playback on the <audio> itself. */
function fakePlayback(canvasElement: HTMLElement, duration: number) {
  const audio = canvasElement.querySelector("audio")
  if (!audio) return
  let position = 0
  let timer: number | undefined
  const stop = () => {
    window.clearInterval(timer)
    timer = undefined
  }
  const tick = () => {
    if (!audio.isConnected) return stop()
    position = Math.min(duration, position + audio.playbackRate / 10)
    audio.dispatchEvent(new Event("timeupdate"))
    if (position < duration) return
    stop()
    audio.dispatchEvent(new Event("ended"))
  }
  Object.defineProperty(audio, "currentTime", {
    get: () => position,
    set: (value: number) => {
      position = value
    },
  })
  audio.play = () => {
    if (timer === undefined) {
      timer = window.setInterval(tick, 100)
      audio.dispatchEvent(new Event("play"))
    }
    return Promise.resolve()
  }
  audio.pause = () => {
    if (timer === undefined) return
    stop()
    audio.dispatchEvent(new Event("pause"))
  }
}

const peaks = (count: number, seed: number) =>
  Array.from({ length: count }, (_, index) =>
    Math.abs(
      Math.sin(index * 1.7 + seed) * Math.sin(index * 0.37 + seed * 2.3),
    ),
  ).map((peak) => 0.2 + 0.8 * peak)

const voice = {
  src: silentWav(42),
  duration: 42,
  peaks: peaks(56, 2),
  transcript: [
    { start: 0, text: "Hi, how are you? This is Carla, from Lumi." },
    {
      start: 5,
      text: "I saw the preview of the Holiday Kit post and I really liked it.",
    },
    {
      start: 18,
      text: "I'd like the post to mention no-cost shipping over $150.",
    },
    {
      start: 29,
      text: "And, if possible, that delivery takes 2 business days in the state capitals.",
    },
  ],
}

const player = {
  src: voice.src,
  duration: voice.duration,
  peaks: voice.peaks,
  transcript: voice.transcript,
  className: "items-end",
}

const meta = {
  title: "AI Chat/Media/Audio attachment",
  component: AudioAttachment,
  subcomponents: { AudioChip, AudioLimitNotice },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="w-[min(504px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AudioAttachment>

export default meta
type Story = StoryObj<typeof meta>
type ChipStory = StoryObj<typeof AudioChip>

const chipControls = {
  controls: {
    include: ["name", "status", "progress", "duration", "onRemove", "onRetry"],
  },
}

function Composer({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid gap-2 rounded-xl bg-background p-2.5 shadow-composer">
      <div>{children}</div>
      <p className="px-1 py-0.5 text-sm text-faint-foreground">
        Ask Community manager for something…
      </p>
    </div>
  )
}

function Sent({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-end gap-2">
      <p className="rounded-xl bg-surface-recessed px-3.5 py-2 text-sm">
        Message from Carla about the holiday post
      </p>
      {children}
    </div>
  )
}

export const Uploading: ChipStory = {
  name: "Sending",
  parameters: chipControls,
  args: {
    name: "holiday-client-audio.m4a",
    status: "uploading",
    progress: 64,
    onRemove: fn(),
  },
  render: (args) => (
    <Composer>
      <AudioChip
        name={args.name}
        status={args.status}
        progress={args.progress}
        onRemove={args.onRemove}
      />
    </Composer>
  ),
  play: async ({ args, canvas }) => {
    const bar = canvas.getByRole("progressbar", {
      name: "Sending holiday-client-audio.m4a",
    })
    await expect(bar).toHaveAttribute("aria-valuenow", "64")
    await expect(bar).toHaveTextContent("64%")
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove holiday-client-audio.m4a" }),
    )
    await expect(args.onRemove).toHaveBeenCalledOnce()
  },
}

/* Already plays while the transcript is on its way. */
export const Transcribing: Story = {
  name: "Transcribing",
  args: { ...player, transcript: undefined, transcribing: true },
  render: (args) => (
    <Sent>
      <AudioAttachment {...args} />
    </Sent>
  ),
  play: async ({ canvas, canvasElement }) => {
    fakePlayback(canvasElement, voice.duration)
    await expect(canvas.getByRole("status")).toHaveTextContent("Transcribing…")
    const toggle = canvas.getByRole("button", { name: "Play audio" })
    await userEvent.click(toggle)
    await waitFor(() => expect(toggle).toHaveAccessibleName("Pause audio"))
    await userEvent.click(toggle)
    await waitFor(() => expect(toggle).toHaveAccessibleName("Play audio"))
  },
}

/* On the waveform: arrows move 5 s, Home and End go to the ends. The speed cycles through 1x, 1.5x and 2x. */
export const Ready: Story = {
  name: "Ready",
  args: { ...player, onTranscriptOpenChange: fn() },
  render: (args) => (
    <Sent>
      <AudioAttachment {...args} />
    </Sent>
  ),
  play: async ({ args, canvas, canvasElement }) => {
    fakePlayback(canvasElement, voice.duration)
    const track = canvas.getByRole("slider", { name: "Audio position" })
    await expect(track).toHaveAttribute("aria-valuetext", "0:00 of 0:42")
    track.focus()
    await userEvent.keyboard("{ArrowRight}{ArrowRight}")
    await expect(track).toHaveAttribute("aria-valuenow", "10")
    await userEvent.keyboard("{ArrowLeft}")
    await expect(track).toHaveAttribute("aria-valuetext", "0:05 of 0:42")
    await userEvent.keyboard("{End}")
    await expect(track).toHaveAttribute("aria-valuenow", "42")
    await userEvent.keyboard("{Home}")
    await expect(track).toHaveAttribute("aria-valuenow", "0")
    const toggle = canvas.getByRole("button", { name: "Play audio" })
    await userEvent.keyboard(" ")
    await waitFor(() => expect(toggle).toHaveAccessibleName("Pause audio"))
    await userEvent.keyboard(" ")
    await waitFor(() => expect(toggle).toHaveAccessibleName("Play audio"))
    await waitFor(() =>
      expect(track.getBoundingClientRect().width).toBeGreaterThan(100),
    )
    const box = track.getBoundingClientRect()
    await userEvent.pointer({
      keys: "[MouseLeft]",
      target: track,
      coords: { clientX: box.left + box.width / 2, clientY: box.top + 4 },
    })
    await waitFor(() => expect(track).toHaveAttribute("aria-valuenow", "21"))
    track.focus()
    await userEvent.keyboard("{Home}")

    const speed = canvas.getByRole("button", { name: "Speed 1x" })
    await userEvent.click(speed)
    await expect(speed).toHaveAccessibleName("Speed 1.5x")
    await expect(canvasElement.querySelector("audio")?.playbackRate).toBe(1.5)
    await userEvent.click(speed)
    await expect(speed).toHaveAccessibleName("Speed 2x")
    await userEvent.click(speed)
    await expect(speed).toHaveAccessibleName("Speed 1x")

    const disclosure = canvas.getByRole("button", { name: "Transcript" })
    await expect(disclosure).toHaveAttribute("aria-expanded", "false")
    await userEvent.click(disclosure)
    await expect(canvas.getByText(/no-cost shipping/)).toBeVisible()
    await userEvent.click(disclosure)
    await expect(args.onTranscriptOpenChange).toHaveBeenLastCalledWith(false)
    await expect(canvas.queryByText(/no-cost shipping/)).not.toBeInTheDocument()
  },
}

/* Two passages that start in the same second are two lines, with no repeated key for React. */
export const SameSecond: Story = {
  name: "Passages in the same second",
  args: {
    ...player,
    transcript: [
      { start: 0, text: "Hi, how are you?" },
      { start: 0, text: "This is Carla, from Lumi." },
      ...voice.transcript.slice(1),
    ],
  },
  render: (args) => (
    <Sent>
      <AudioAttachment {...args} />
    </Sent>
  ),
  play: async ({ canvas }) => {
    const error = spyOn(console, "error")
    try {
      await userEvent.click(canvas.getByRole("button", { name: "Transcript" }))
      await expect(canvas.getByText("This is Carla, from Lumi.")).toBeVisible()
      const repeated = error.mock.calls.filter(([message]) =>
        String(message).includes("same key"),
      )
      await expect(repeated).toHaveLength(0)
    } finally {
      error.mockRestore()
    }
  },
}

/* The waveform with no width, as in a layout that collapses mid-drag: the pointer doesn't turn the time into NaN. */
export const NoWidth: Story = {
  name: "Waveform with no width",
  args: { ...player, transcript: undefined },
  render: (args) => (
    <div className="w-0">
      <AudioAttachment {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const track = canvas.getByRole("slider", { name: "Audio position" })
    await expect(track.getBoundingClientRect().width).toBe(0)
    const box = track.getBoundingClientRect()
    await userEvent.pointer({
      keys: "[MouseLeft]",
      target: track,
      coords: { clientX: box.left, clientY: box.top + 4 },
    })
    await expect(track).toHaveAttribute("aria-valuenow", "0")
    await expect(track).toHaveAttribute("aria-valuetext", "0:00 of 0:42")
  },
}

/* Without `src` there is nothing to play: Play turns off and says why, without pretending; the bar and the lines still seek. */
export const NoSource: Story = {
  name: "No file yet",
  args: { ...player, src: undefined, defaultTranscriptOpen: true },
  render: (args) => (
    <Sent>
      <AudioAttachment {...args} />
    </Sent>
  ),
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole("button", { name: "Play audio" })
    await expect(toggle).toHaveAttribute("aria-disabled", "true")
    toggle.focus()
    await waitFor(() =>
      expect(toggle).toHaveAccessibleDescription(
        "The audio is not available yet",
      ),
    )
    await userEvent.click(
      canvas.getByRole("button", { name: /I saw the preview/ }),
    )
    const track = canvas.getByRole("slider", { name: "Audio position" })
    await expect(track).toHaveAttribute("aria-valuetext", "0:05 of 0:42")
    track.focus()
    await userEvent.keyboard(" ")
    await expect(toggle).toHaveAccessibleName("Play audio")
    await expect(canvas.getByRole("button", { name: "Speed 1x" })).toBeVisible()
  },
}

const brokenSrc = "data:audio/wav,not-audio"

/* A file that doesn't load turns Play off, swaps the time and speed for the notice and stops the bar and the lines; the transcript stays. */
export const LoadError: Story = {
  name: "Audio that doesn't load",
  args: { ...player, src: brokenSrc },
  render: (args) => (
    <Sent>
      <AudioAttachment {...args} />
    </Sent>
  ),
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole("button", { name: "Play audio" })
    await waitFor(() => expect(toggle).toHaveAttribute("aria-disabled", "true"))
    await expect(toggle).not.toHaveFocus()
    toggle.focus()
    await waitFor(() =>
      expect(toggle).toHaveAccessibleDescription("The audio couldn't load"),
    )
    await expect(canvas.getByText("Didn't load")).toBeVisible()
    await expect(canvas.queryByText("0:00 / 0:42")).toBeNull()
    await expect(canvas.queryByRole("button", { name: /^Speed/ })).toBeNull()
    const track = canvas.getByRole("slider", { name: "Audio position" })
    await expect(track).toHaveAttribute("aria-disabled", "true")
    await expect(track).not.toHaveAttribute("tabindex")
    await userEvent.tab()
    await expect(track).not.toHaveFocus()
    const box = track.getBoundingClientRect()
    await userEvent.pointer({
      keys: "[MouseLeft]",
      target: track,
      coords: { clientX: box.left + box.width / 2, clientY: box.top + 4 },
    })
    await expect(track).toHaveAttribute("aria-valuenow", "0")
    await userEvent.click(canvas.getByRole("button", { name: "Transcript" }))
    const line = canvas.getByRole("button", { name: /I saw the preview/ })
    await expect(line).toBeVisible()
    await expect(line).toBeDisabled()
  },
}

/* In server HTML, the file can fail before hydration, when React doesn't hear `error` yet: Play turns off all the same. */
export const LoadErrorBeforeHydration: Story = {
  name: "Audio that fails before hydration",
  args: { ...player, src: brokenSrc },
  render: () => <div data-testid="ssr" />,
  play: async ({ canvas }) => {
    const host = canvas.getByTestId("ssr")
    const errors: unknown[] = []
    let root: Root | undefined
    try {
      const tree = <AudioAttachment {...player} src={brokenSrc} />
      host.innerHTML = renderToString(tree)
      const audio = host.querySelector("audio")
      await waitFor(() => expect(audio?.error).not.toBeNull())
      root = hydrateRoot(host, tree, {
        onRecoverableError: (error) => errors.push(error),
      })
      const toggle = within(host).getByRole("button", { name: "Play audio" })
      await waitFor(() =>
        expect(toggle).toHaveAttribute("aria-disabled", "true"),
      )
      await expect(errors).toEqual([])
    } finally {
      root?.unmount()
    }
  },
}

/* An error midway takes the speed, the bar and the lines out of Tab: their focus goes to Play, and the Transcript keeps its own. */
export const FailsMidway: Story = {
  name: "Audio that fails midway",
  args: { ...player, defaultTranscriptOpen: true },
  render: (args) => (
    <Sent>
      <AudioAttachment {...args} />
    </Sent>
  ),
  play: async ({ canvas, canvasElement }) => {
    const audio = canvasElement.querySelector("audio") as HTMLAudioElement
    await waitFor(() => expect(audio.readyState).toBeGreaterThan(0))
    const toggle = canvas.getByRole("button", { name: "Play audio" })
    const failFrom = async (target: HTMLElement) => {
      target.focus()
      audio.dispatchEvent(new Event("error"))
      await waitFor(() =>
        expect(toggle).toHaveAttribute("aria-disabled", "true"),
      )
      const landed = document.activeElement
      audio.dispatchEvent(new Event("loadstart"))
      await waitFor(() =>
        expect(toggle).not.toHaveAttribute("aria-disabled", "true"),
      )
      return landed
    }
    const speed = canvas.getByRole("button", { name: /^Speed/ })
    await expect(await failFrom(speed)).toBe(toggle)
    const track = canvas.getByRole("slider", { name: "Audio position" })
    await expect(await failFrom(track)).toBe(toggle)
    const line = canvas.getByRole("button", { name: /I saw the preview/ })
    await expect(await failFrom(line)).toBe(toggle)
    const trigger = canvas.getByRole("button", { name: "Transcript" })
    await expect(await failFrom(trigger)).toBe(trigger)
    trigger.blur()
  },
}

/* The "0:18" in the reply takes the player to the passage and plays; the passage's line stays lit. */
export const Playing: Story = {
  name: "Playing",
  args: { ...player, defaultTranscriptOpen: true, defaultSpeed: 1.5 },
  render: function Render(args) {
    const player = React.useRef<AudioAttachmentHandle>(null)
    return (
      <div className="grid gap-4">
        <Sent>
          <AudioAttachment {...args} ref={player} />
        </Sent>
        <p className="text-sm leading-[22px]">
          Carla asks for no-cost shipping over $150 (at{" "}
          <AudioTimeLink
            seconds={18}
            onSeek={(seconds) => player.current?.seek(seconds, { play: true })}
          />
          ). Do you want me to adjust the caption?
        </p>
      </div>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    fakePlayback(canvasElement, voice.duration)
    const track = canvas.getByRole("slider", { name: "Audio position" })
    const line = canvas.getByRole("button", { name: /I saw the preview/ })
    await userEvent.click(line)
    await waitFor(() => expect(line).toHaveAttribute("aria-current", "true"))
    const now = Number(track.getAttribute("aria-valuenow"))
    await expect(now >= 5 && now < 18).toBe(true)
    await userEvent.click(
      canvas.getByRole("button", { name: "Listen from 0:18" }),
    )
    const toggle = canvas.getByRole("button", { name: /audio$/ })
    await waitFor(() => expect(toggle).toHaveAccessibleName("Pause audio"))
    await waitFor(
      () =>
        expect(Number(track.getAttribute("aria-valuenow"))).toBeGreaterThan(18),
      { timeout: 4000 },
    )
    await expect(
      canvas.getByRole("button", { name: /no-cost shipping/ }),
    ).toHaveAttribute("aria-current", "true")
    await expect(
      canvas.getByRole("button", { name: "Speed 1.5x" }),
    ).toBeVisible()
  },
}

/* The app changes the status: the new try sends again and, here, fails again. The focus goes to Remove. */
export const Failed: ChipStory = {
  name: "Failed",
  parameters: chipControls,
  args: {
    name: "holiday-client-audio.m4a",
    status: "failed",
    onRetry: fn(),
    onRemove: fn(),
  },
  render: function Render(args) {
    const [status, setStatus] = React.useState(args.status)
    return (
      <Composer>
        <AudioChip
          name={args.name}
          status={status}
          onRetry={() => {
            args.onRetry?.()
            setStatus("uploading")
            window.setTimeout(() => setStatus("failed"), 300)
          }}
          onRemove={args.onRemove}
        />
      </Composer>
    )
  },
  play: async ({ args, canvas, canvasElement }) => {
    const chip = canvasElement.querySelector("[data-slot=audio-chip]")
    await expect(chip).toHaveAttribute("data-status", "failed")
    await expect(canvas.getByText("Not sent")).toBeVisible()
    await waitFor(() =>
      expect(canvas.getByRole("status")).toHaveTextContent(
        "holiday-client-audio.m4a was not sent",
      ),
    )
    await userEvent.click(
      canvas.getByRole("button", {
        name: "Try again sending holiday-client-audio.m4a",
      }),
    )
    await expect(args.onRetry).toHaveBeenCalledOnce()
    await expect(chip).toHaveAttribute("data-status", "uploading")
    const remove = canvas.getByRole("button", {
      name: "Remove holiday-client-audio.m4a",
    })
    await expect(remove).toHaveFocus()
    await waitFor(() => expect(chip).toHaveAttribute("data-status", "failed"))
    remove.blur()
  },
}

/* Ready to send: the audio waveform, the name and the duration; Remove takes the chip away. */
export const ChipReady: ChipStory = {
  name: "Ready in the composer (chip with a waveform)",
  parameters: chipControls,
  args: {
    name: "holiday-client-audio.m4a",
    duration: 42,
    peaks: peaks(20, 2),
    onRemove: fn(),
  },
  render: (args) => (
    <Composer>
      <AudioChip {...args} />
    </Composer>
  ),
  play: async ({ args, canvas, canvasElement }) => {
    const chip = canvasElement.querySelector("[data-slot=audio-chip]")
    await expect(chip).toHaveAttribute("data-status", "ready")
    const wave = chip?.querySelector("[aria-hidden=true]")
    await expect(wave?.children).toHaveLength(20)
    await expect(canvas.getByText("0:42")).toBeVisible()
    await expect(canvas.getByTitle("holiday-client-audio.m4a")).toBeVisible()
    await expect(chip?.querySelector(".tabler-icon-alert-triangle")).toBeNull()
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove holiday-client-audio.m4a" }),
    )
    await expect(args.onRemove).toHaveBeenCalledOnce()
  },
}

/* Above 10 min the chip turns amber and the line below says what to do, in words and not only in color. */
export const TooLong: ChipStory = {
  name: "Too long",
  parameters: chipControls,
  args: {
    name: "briefing-meeting.m4a",
    duration: 872,
    peaks: peaks(20, 3),
    onRemove: fn(),
  },
  render: (args) => (
    <div className="grid gap-2">
      <Composer>
        <AudioChip {...args} />
      </Composer>
      <AudioLimitNotice duration={args.duration ?? 0} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("14:32")).toBeVisible()
    await expect(
      canvas.getByText(", over the limit of 10 min", { exact: false }),
    ).toHaveClass("sr-only")
    await expect(
      canvasElement.querySelector("[data-slot=audio-chip]"),
    ).toHaveAttribute("data-status", "too-long")
    await expect(
      canvas.getByText(/Audio up to 10 min. This one is 14:32/),
    ).toBeVisible()
  },
}
