import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconMicrophone } from "@tabler/icons-react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { IconAction } from "./icon-action"
import { type MicDevice, MicPreferences } from "./mic-preferences"
import { VoiceButton } from "./voice-recorder"

const devices: MicDevice[] = [
  { id: "default", label: "System default", kind: "system" },
  { id: "macbook", label: "MacBook microphone", kind: "microphone" },
  { id: "airpods", label: "Ana's AirPods", kind: "headset" },
]

const levels = Array.from({ length: 52 }, (_, index) =>
  Math.min(
    1,
    0.15 + Math.abs(Math.sin(index * 0.55)) * (0.3 + (index % 7) / 9),
  ),
)

const meta = {
  title: "AI Chat/Composer/Microphone preferences",
  component: MicPreferences,
  tags: ["autodocs"],
  args: {
    devices,
    defaultValue: "airpods",
    status: "listening",
    levels,
    onValueChange: fn(),
    onOpenChange: fn(),
    children: <IconAction label="Record voice message" icon={IconMicrophone} />,
  },
  render: (args) => (
    <div className="flex w-[min(100%,46rem)] justify-end px-4 pt-[30rem] pb-4">
      <MicPreferences {...args} />
    </div>
  ),
  parameters: { a11y: { test: "error" } },
} satisfies Meta<typeof MicPreferences>

export default meta
type Story = StoryObj<typeof meta>

async function openWithKeyboard(canvasElement: HTMLElement) {
  const mic = within(canvasElement).getByRole("button", {
    name: "Record voice message",
  })
  mic.focus()
  await userEvent.keyboard("{Shift>}{F10}{/Shift}")
  const page = within(canvasElement.ownerDocument.body)
  const dialog = await page.findByRole("dialog", { name: "Microphone" })
  await waitFor(() => expect(dialog).toBeVisible())
  await waitFor(() =>
    expect(
      dialog.getAnimations().filter((motion) => motion.playState === "running"),
    ).toEqual([]),
  )
  await expect(mic.parentElement).toHaveAttribute("data-open")
  return { mic, dialog, panel: within(dialog) }
}

export const Connecting: Story = {
  name: "Connecting",
  args: { status: "connecting" },
  play: async ({ canvasElement, args, step }) => {
    const mic = within(canvasElement).getByRole("button", {
      name: "Record voice message",
    })
    await step("a right-click opens it", async () => {
      await userEvent.pointer({ keys: "[MouseRight]", target: mic })
      const page = within(canvasElement.ownerDocument.body)
      const dialog = await page.findByRole("dialog", { name: "Microphone" })
      await waitFor(() => expect(dialog).toBeVisible())
      await expect(within(dialog).getByRole("status")).toHaveTextContent(
        "Opening the microphone…",
      )
      await expect(dialog.querySelector("[data-slot=spinner]")).not.toBeNull()
      await expect(args.onOpenChange).toHaveBeenCalledWith(true)
    })
    await step(
      "Esc closes it and returns focus to the microphone",
      async () => {
        await userEvent.keyboard("{Escape}")
        await waitFor(() => expect(mic).toHaveFocus())
      },
    )
    await step("Shift+F10 opens it again", async () => {
      await openWithKeyboard(canvasElement)
    })
  },
}

export const Listening: Story = {
  name: "Listening",
  play: async ({ canvasElement, args, step }) => {
    const { panel, dialog } = await openWithKeyboard(canvasElement)
    const list = panel.getByRole("listbox", { name: "Input" })
    const airpods = within(list).getByRole("option", { name: "Ana's AirPods" })
    await step("focus opens on the chosen device", async () => {
      await expect(airpods).toHaveAttribute("aria-selected", "true")
      await waitFor(() => expect(airpods).toHaveFocus())
      await expect(panel.getByRole("status")).toHaveTextContent(
        "Speak to test the microphone",
      )
      await expect(dialog).toHaveTextContent("Live testAna's AirPods")
    })
    await step("the wave fills the width, newest on the right", async () => {
      const wave = dialog.querySelector("[data-slot=waveform]") as HTMLElement
      const box = wave.parentElement as HTMLElement
      const inner =
        box.clientWidth -
        2 * Number.parseFloat(getComputedStyle(box).paddingLeft)
      await expect(wave.clientWidth).toBe(inner)
      await expect(wave.clientHeight).toBe(36)
      const bars = wave.querySelector("svg") as SVGSVGElement
      await expect(
        wave.getBoundingClientRect().right - bars.getBoundingClientRect().right,
      ).toBe(0)
    })
    await step("a click switches the device under test", async () => {
      await userEvent.click(
        within(list).getByRole("option", { name: "MacBook microphone" }),
      )
      await expect(args.onValueChange).toHaveBeenLastCalledWith("macbook")
      await expect(dialog).toHaveTextContent("Live testMacBook microphone")
    })
    await step("the arrows and Enter pick with the keyboard", async () => {
      await userEvent.keyboard("{ArrowDown}")
      await expect(airpods).toHaveFocus()
      await expect(args.onValueChange).toHaveBeenCalledTimes(1)
      await userEvent.keyboard("{Enter}")
      await expect(args.onValueChange).toHaveBeenLastCalledWith("airpods")
      await expect(dialog).toHaveTextContent("Live testAna's AirPods")
    })
  },
}

export const Silent: Story = {
  name: "No audio",
  args: { status: "silent" },
  play: async ({ canvasElement }) => {
    const { panel } = await openWithKeyboard(canvasElement)
    await expect(panel.getByRole("status")).toHaveTextContent(
      "We didn't hear anything. Try another microphone",
    )
  },
}

export const PermissionDenied: Story = {
  name: "Permission denied",
  args: { status: "denied" },
  play: async ({ canvasElement }) => {
    const { panel, dialog } = await openWithKeyboard(canvasElement)
    await expect(panel.getByRole("status")).toHaveTextContent(
      "Allow the microphone in your browser settings",
    )
    await expect(dialog).toHaveTextContent("Live testNo access")
    await expect(dialog.querySelector("[data-slot=waveform]")).toBeNull()
  },
}

export const DeviceError: Story = {
  name: "Device error",
  args: { status: "device-error", defaultValue: "macbook" },
  play: async ({ canvasElement }) => {
    const { panel, dialog } = await openWithKeyboard(canvasElement)
    await expect(panel.getByRole("status")).toHaveTextContent(
      "This microphone couldn't open",
    )
    await expect(dialog).toHaveTextContent("Live testMacBook microphone")
  },
}

export const PreferredMissing: Story = {
  name: "Preferred microphone missing",
  args: {
    devices: [
      ...devices,
      {
        id: "rode",
        label: "Rode NT-USB",
        kind: "microphone",
        available: false,
      },
    ],
    defaultValue: "default",
  },
  play: async ({ canvasElement }) => {
    const { panel } = await openWithKeyboard(canvasElement)
    const missing = panel.getByRole("option", {
      name: "Rode NT-USB (unavailable)",
    })
    await expect(missing).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(missing)
    await expect(
      panel.getByRole("option", { name: "System default" }),
    ).toHaveAttribute("aria-selected", "true")
  },
}

export const MobileSheet: Story = {
  name: "Sheet on a phone",
  args: {
    presentation: "sheet",
    className:
      "data-[presentation=sheet]:mx-auto data-[presentation=sheet]:w-90",
  },
  render: (args) => (
    <div className="mx-auto flex h-dvh w-90 items-end justify-end bg-surface-recessed p-4">
      <MicPreferences {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const { mic, dialog, panel } = await openWithKeyboard(canvasElement)
    await expect(dialog).toHaveAttribute("data-presentation", "sheet")
    await userEvent.click(panel.getByRole("button", { name: "Close" }))
    await waitFor(() => expect(mic).toHaveFocus())
    await openWithKeyboard(canvasElement)
  },
}

/* In the composer, the child is the `VoiceButton`: a right-click or Shift+F10 on it opens the preferences. */
export const WithVoiceButton: Story = {
  name: "With the composer's Dictate button",
  args: { children: <VoiceButton onPreferences={() => {}} /> },
  play: async ({ canvasElement, args }) => {
    const page = within(canvasElement.ownerDocument.body)
    const mic = within(canvasElement).getByRole("button", { name: "Dictate" })
    await userEvent.pointer({ keys: "[MouseRight]", target: mic })
    const dialog = await page.findByRole("dialog", { name: "Microphone" })
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true)
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
    await waitFor(() => expect(mic).toHaveFocus())
    await userEvent.keyboard("{Shift>}{F10}{/Shift}")
    await waitFor(() =>
      expect(page.getByRole("dialog", { name: "Microphone" })).toBeVisible(),
    )
    await expect(mic.parentElement).toHaveAttribute("data-open")
  },
}

const hint = "Dictate · right-click to choose the microphone"

const pause = (ms: number) =>
  new Promise((resolve) => window.setTimeout(resolve, ms))

/* A right-click before the tooltip's 0.4 s: it does not open over the panel, and one Esc closes the panel. */
export const RightClickBeforeHint: Story = {
  name: "Right-click before the tooltip",
  args: { children: <VoiceButton onPreferences={() => {}} /> },
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body)
    const mic = within(canvasElement).getByRole("button", { name: "Dictate" })
    const tip = page.getByText(hint)
    const tone = getComputedStyle(tip).backgroundColor
    await userEvent.hover(mic)
    await userEvent.pointer({ keys: "[MouseRight]", target: mic })
    const dialog = await page.findByRole("dialog", { name: "Microphone" })
    await pause(600)
    await expect(tip).not.toBeVisible()
    await expect(getComputedStyle(tip).backgroundColor).toBe(tone)
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
    await waitFor(() => expect(mic).toHaveFocus())
  },
}

/* With the tooltip already open, the right-click closes it; once the panel closes, it returns on hover. */
export const RightClickAfterHint: Story = {
  name: "Right-click after the tooltip",
  args: { children: <VoiceButton onPreferences={() => {}} /> },
  play: async ({ canvasElement }) => {
    const page = within(canvasElement.ownerDocument.body)
    const mic = within(canvasElement).getByRole("button", { name: "Dictate" })
    await userEvent.hover(mic)
    const tip = await page.findByRole("tooltip", { name: hint })
    await waitFor(() => expect(tip).toBeVisible())
    await userEvent.pointer({ keys: "[MouseRight]", target: mic })
    const dialog = await page.findByRole("dialog", { name: "Microphone" })
    await waitFor(() => expect(tip).not.toBeVisible())
    await pause(600)
    await expect(tip).not.toBeVisible()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
    await userEvent.unhover(mic)
    await userEvent.hover(mic)
    await waitFor(() => expect(tip).toBeVisible())
  },
}
