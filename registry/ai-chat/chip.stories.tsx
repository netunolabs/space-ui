import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconCornerDownRight } from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent } from "storybook/test"

import { Chip } from "./chip"

const meta = {
  title: "AI Chat/Base/Chip",
  component: Chip,
  tags: ["autodocs"],
  args: { children: "Wrong information", onClick: fn() },
} satisfies Meta<typeof Chip>

export default meta
type Story = StoryObj<typeof meta>

const glyphOf = (chip: HTMLElement) =>
  chip.querySelector<SVGElement>("svg:not([data-slot=spinner])")

/* 28px, 13px/500 and the thin border; the click calls `onClick`. */
export const Default: Story = {
  name: "Default",
  play: async ({ args, canvas }) => {
    const chip = canvas.getByRole("button", { name: "Wrong information" })
    await expect(chip.getBoundingClientRect().height).toBe(28)
    await expect(getComputedStyle(chip).fontSize).toBe("13px")
    await expect(getComputedStyle(chip).fontWeight).toBe("500")
    await expect(chip).not.toHaveAttribute("aria-pressed")
    await userEvent.click(chip)
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
}

/* The 14px arrow in the icon tone, as in a next step suggestion. */
export const WithIcon: Story = {
  name: "With icon",
  args: { icon: IconCornerDownRight, children: "Schedule for Friday at 18:00" },
  play: async ({ canvas }) => {
    const chip = canvas.getByRole("button", {
      name: "Schedule for Friday at 18:00",
    })
    const icon = glyphOf(chip)
    await expect(icon).toHaveAttribute("aria-hidden", "true")
    await expect(icon?.getBoundingClientRect().width).toBe(14)
    await expect(icon).toHaveClass("text-icon")
  },
}

const reasons = [
  "Wrong tone for the brand",
  "Wrong information",
  "Didn't follow the request",
  "Outdated data",
  "Too long",
  "Other",
]

function Reasons({ initial }: { initial: string[] }) {
  const [picked, setPicked] = React.useState(initial)
  const toggle = (reason: string, on: boolean) =>
    setPicked((current) =>
      on ? [...current, reason] : current.filter((item) => item !== reason),
    )
  return (
    <fieldset className="flex max-w-[440px] flex-wrap gap-1.5 border-0">
      <legend className="mb-2 text-sm font-medium">What didn't work?</legend>
      {reasons.map((reason) => (
        <Chip
          key={reason}
          pressed={picked.includes(reason)}
          onPressedChange={(on) => toggle(reason, on)}
        >
          {reason}
        </Chip>
      ))}
    </fieldset>
  )
}

/* Toggle: when on, the pressed background, the field border and the check on the left. */
export const Pressed: Story = {
  name: "Checked",
  render: () => <Reasons initial={["Wrong tone for the brand", "Too long"]} />,
  play: async ({ canvas }) => {
    const on = canvas.getByRole("button", { name: "Wrong tone for the brand" })
    const off = canvas.getByRole("button", { name: "Wrong information" })
    await expect(on).toHaveAttribute("aria-pressed", "true")
    await expect(glyphOf(on)).not.toBeNull()
    await expect(off).toHaveAttribute("aria-pressed", "false")
    await expect(glyphOf(off)).toBeNull()
    await expect(getComputedStyle(on).backgroundColor).not.toBe(
      getComputedStyle(off).backgroundColor,
    )
    await userEvent.click(off)
    await expect(off).toHaveAttribute("aria-pressed", "true")
    await expect(glyphOf(off)).not.toBeNull()
    off.focus()
    await userEvent.keyboard(" ")
    await expect(off).toHaveAttribute("aria-pressed", "false")
    off.blur()
  },
}

const suggestions = [
  "Generate 3 variations of the image",
  "Schedule for Friday at 18:00",
  "See the result by audience",
]

/* The chosen one spins and the others are disabled, but still in the Tab order. */
export const Pending: Story = {
  name: "Sending",
  render: () => (
    <div className="flex flex-wrap gap-1.5">
      {suggestions.map((text, index) => (
        <Chip
          key={text}
          icon={IconCornerDownRight}
          pending={index === 1}
          disabled={index !== 1}
          focusableWhenDisabled
        >
          {text}
        </Chip>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const busy = canvas.getByRole("button", {
      name: "Schedule for Friday at 18:00",
    })
    await expect(busy).toHaveAttribute("aria-busy", "true")
    await expect(busy.querySelector("[data-slot=spinner]")).not.toBeNull()
    await expect(glyphOf(busy)).toBeNull()
    const idle = canvas.getByRole("button", {
      name: "Generate 3 variations of the image",
    })
    await expect(idle).toHaveAttribute("aria-disabled", "true")
    await expect(idle.querySelector("[data-slot=spinner]")).toBeNull()
    await userEvent.tab()
    await expect(idle).toHaveFocus()
    idle.blur()
  },
}

/* While it spins, click and Enter don't reach `onClick`, even without `disabled`, and the screen reader hears that it's unavailable. */
export const PendingIgnoresPress: Story = {
  name: "Sending ignores the click",
  args: {
    icon: IconCornerDownRight,
    children: "Schedule for Friday at 18:00",
    pending: true,
  },
  play: async ({ args, canvas }) => {
    const chip = canvas.getByRole("button", {
      name: "Schedule for Friday at 18:00",
    })
    await expect(chip).toHaveAttribute("aria-disabled", "true")
    await expect(chip).toHaveAttribute("aria-busy", "true")
    await userEvent.click(chip)
    await userEvent.keyboard("{Enter}")
    await expect(args.onClick).not.toHaveBeenCalled()
    chip.blur()
  },
}

/* An `onClick` that calls `preventDefault` cancels the change: the toggle stays as it was. */
export const PressCanceled: Story = {
  name: "Canceled click doesn't toggle",
  args: {
    pressed: false,
    onPressedChange: fn(),
    onClick: fn((event: React.MouseEvent) => event.preventDefault()),
  },
  play: async ({ args, canvas }) => {
    const chip = canvas.getByRole("button", { name: "Wrong information" })
    await userEvent.click(chip)
    await expect(args.onClick).toHaveBeenCalledOnce()
    await expect(args.onPressedChange).not.toHaveBeenCalled()
    chip.blur()
  },
}

/* Keyboard focus gets the kit's ring; Enter chooses. */
export const Focus: Story = {
  name: "Keyboard focus",
  args: { icon: IconCornerDownRight, children: "See the result by audience" },
  play: async ({ args, canvas }) => {
    const chip = canvas.getByRole("button", {
      name: "See the result by audience",
    })
    await userEvent.tab()
    await expect(chip).toHaveFocus()
    await expect(getComputedStyle(chip).boxShadow).not.toBe("none")
    await userEvent.keyboard("{Enter}")
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
}

/* At 360px the reasons wrap into rows; no chip cuts its text. */
export const Mobile: Story = {
  name: "On a phone",
  render: () => (
    <div className="w-[328px]">
      <Reasons initial={["Too long"]} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const chips = [
      ...canvasElement.querySelectorAll<HTMLElement>("button[aria-pressed]"),
    ]
    await expect(chips).toHaveLength(reasons.length)
    for (const chip of chips)
      await expect(chip.scrollWidth).toBeLessThanOrEqual(chip.clientWidth)
    const rows = new Set(chips.map((chip) => chip.offsetTop))
    await expect(rows.size).toBeGreaterThan(1)
  },
}
