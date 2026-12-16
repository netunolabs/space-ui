import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"

import { StatusDot } from "./status-dot"

const meta = {
  title: "AI Chat/Base/Status dot",
  component: StatusDot,
  tags: ["autodocs"],
  args: { tone: "info" },
  argTypes: {
    tone: {
      control: "select",
      options: ["info", "success", "warning", "danger", "neutral"],
    },
  },
} satisfies Meta<typeof StatusDot>

export default meta
type Story = StoryObj<typeof meta>

const dotsIn = (root: HTMLElement) => [
  ...root.querySelectorAll<HTMLElement>("[data-slot=status-dot]"),
]

/* Hidden from screen readers: the meaning is always in the text beside it. */
export const Default: Story = {
  name: "Default",
  play: async ({ canvasElement }) => {
    const [dot] = dotsIn(canvasElement)
    await expect(dot).toHaveAttribute("aria-hidden", "true")
    await expect(dot.getBoundingClientRect().width).toBe(8)
  },
}

const tones = [
  { tone: "info", label: "Working now" },
  { tone: "success", label: "Connected" },
  { tone: "warning", label: "Waiting for your approval" },
  { tone: "danger", label: "Failed" },
  { tone: "neutral", label: "Draft" },
] as const

export const Tones: Story = {
  name: "Tones with text",
  render: () => (
    <ul className="grid gap-2 text-sm">
      {tones.map((item) => (
        <li key={item.tone} className="flex items-center gap-2">
          <StatusDot tone={item.tone} />
          {item.label}
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const dots = dotsIn(canvasElement)
    await expect(dots.map((dot) => dot.dataset.tone)).toEqual(
      tones.map((item) => item.tone),
    )
    const colors = new Set(
      dots.map((dot) => getComputedStyle(dot).backgroundColor),
    )
    await expect(colors.size).toBe(tones.length)
  },
}

/* Pulses while something is going on; with reduced motion, it stays still. */
export const Pulse: Story = {
  name: "Pulsing",
  render: () => (
    <div className="grid gap-3 text-sm">
      <div className="flex items-center gap-2">
        <StatusDot tone="info" pulse />
        <span>Paid media is working</span>
      </div>
      <div className="flex items-center gap-2" data-motion="reduce">
        <StatusDot tone="info" pulse />
        <span>With reduced motion: still</span>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [moving, still] = dotsIn(canvasElement)
    await expect(getComputedStyle(moving).animationName).toBe("pulse")
    await expect(getComputedStyle(still).animationName).toBe("none")
  },
}

/* The halo marks what needs attention, as in the request banner. */
export const Halo: Story = {
  name: "With halo",
  render: () => (
    <div className="grid gap-3 text-sm">
      <div className="flex items-center gap-2">
        <StatusDot tone="warning" halo />
        <span className="font-medium">Approval needed</span>
      </div>
      <div className="flex items-center gap-2">
        <StatusDot tone="danger" halo />
        <span className="font-medium">Couldn't apply</span>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const dot of dotsIn(canvasElement))
      await expect(getComputedStyle(dot).boxShadow).toContain("3px")
  },
}

/* In a sidebar item: the dot on the right and the state in `sr-only`. */
export const InSidebar: Story = {
  name: "In the sidebar",
  render: () => (
    <div className="flex h-8 w-64 items-center gap-2 rounded-lg bg-sidebar-accent pr-2.5 pl-2 text-sm">
      <span className="min-w-0 flex-1 truncate font-medium">Paid media</span>
      <StatusDot tone="info" pulse />
      <span className="sr-only">Working</span>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("Working")).toHaveClass("sr-only")
    await expect(dotsIn(canvasElement)[0]).toHaveAttribute(
      "aria-hidden",
      "true",
    )
  },
}
