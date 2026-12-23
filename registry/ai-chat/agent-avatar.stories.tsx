import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"

import { AgentAvatar, type AgentHue, agentHueStyle } from "./agent-avatar"

const meta = {
  title: "AI Chat/Base/Agent avatar",
  component: AgentAvatar,
  tags: ["autodocs"],
  args: { hue: "uranus", size: 32 },
  argTypes: {
    hue: {
      control: "select",
      options: ["uranus", "tide", "nebula", "saturn", "aurora", "mars"],
    },
    size: { control: "select", options: [14, 16, 20, 24, 32, 40] },
    status: {
      control: "select",
      options: [undefined, "info", "success", "warning", "danger", "neutral"],
    },
  },
} satisfies Meta<typeof AgentAvatar>

export default meta
type Story = StoryObj<typeof meta>

const avatarsIn = (root: HTMLElement) => [
  ...root.querySelectorAll<HTMLElement>("[data-slot=agent-avatar]"),
]

const fills = (avatar: HTMLElement) =>
  [...avatar.querySelectorAll("circle, path")].map(
    (shape) => getComputedStyle(shape).fill,
  )

/* Decorative: the agent's name is always beside it. The three shades come from the agent's color. */
export const Default: Story = {
  name: "Default",
  play: async ({ canvasElement }) => {
    const [avatar] = avatarsIn(canvasElement)
    await expect(avatar).toHaveAttribute("aria-hidden", "true")
    await expect(avatar.style.getPropertyValue("--agent")).toBe("var(--uranus)")
    await expect(avatar.getBoundingClientRect().width).toBe(32)
    const [lit, shade, crater] = fills(avatar)
    await expect(new Set([lit, shade, crater]).size).toBe(3)
  },
}

const agents: { hue: AgentHue; name: string }[] = [
  { hue: "uranus", name: "Community manager" },
  { hue: "tide", name: "Paid media" },
  { hue: "nebula", name: "Budget control" },
  { hue: "saturn", name: "Topic research" },
  { hue: "aurora", name: "Copy editor" },
  { hue: "mars", name: "Data export" },
]

/* The agent's color only on the planet, on 2px lines and on 12% backgrounds; never on text. */
export const Hues: Story = {
  name: "Agent colors",
  render: () => (
    <ul className="grid w-[30rem] grid-cols-2 gap-2 text-sm font-medium">
      {agents.map((agent) => (
        <li
          key={agent.hue}
          className="flex h-8 items-center gap-2 rounded-lg bg-(--agent)/12 px-2.5 shadow-[inset_2px_0_0_var(--agent)]"
          style={agentHueStyle(agent.hue)}
        >
          <AgentAvatar hue={agent.hue} />
          <span className="truncate">{agent.name}</span>
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const lit = avatarsIn(canvasElement).map((avatar) => fills(avatar)[0])
    await expect(new Set(lit).size).toBe(agents.length)
  },
}

const sizes = [14, 16, 20, 24, 32, 40] as const

export const Sizes: Story = {
  name: "Sizes",
  render: () => (
    <div className="flex items-end gap-4">
      {sizes.map((size) => (
        <div
          key={size}
          className="grid justify-items-center gap-1 text-xs text-muted-foreground"
        >
          <AgentAvatar hue="saturn" size={size} />
          {size}px
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const widths = avatarsIn(canvasElement).map(
      (avatar) => avatar.getBoundingClientRect().width,
    )
    await expect(widths).toEqual([...sizes])
  },
}

/* The dot in the corner, with the status said in text beside it. */
export const WithStatus: Story = {
  name: "With a status dot",
  render: () => (
    <ul className="grid gap-3 text-sm">
      <li className="flex items-center gap-2">
        <AgentAvatar hue="tide" size={20} status="info" pulse />
        <span className="font-medium">Paid media</span>
        <span className="text-muted-foreground">working</span>
      </li>
      <li className="flex items-center gap-2">
        <AgentAvatar hue="uranus" size={32} status="warning" />
        <span className="font-medium">Community manager</span>
        <span className="text-muted-foreground">waiting for you</span>
      </li>
      <li className="flex items-center gap-2">
        <AgentAvatar hue="aurora" size={40} status="success" />
        <span className="font-medium">Copy editor</span>
        <span className="text-muted-foreground">finished</span>
      </li>
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const dots = canvasElement.querySelectorAll<HTMLElement>(
      "[data-slot=agent-avatar] [data-slot=status-dot]",
    )
    await expect(dots).toHaveLength(3)
    await expect(getComputedStyle(dots[0]).animationName).toBe("pulse")
  },
}

/* In a work row, at icon size (14px). */
export const InRow: Story = {
  name: "In a row",
  render: () => (
    <p className="flex h-7 items-center gap-1.5 px-2 text-sm text-muted-foreground">
      <AgentAvatar hue="nebula" />
      Asked{" "}
      <span className="font-medium text-foreground/80">Budget control</span> to
      review the budget
    </p>
  ),
  play: async ({ canvasElement }) => {
    const [avatar] = avatarsIn(canvasElement)
    await expect(avatar.getBoundingClientRect().width).toBe(14)
    await expect(avatar).toHaveAttribute("data-hue", "nebula")
  },
}

/* Any drawing in place of the planet, such as a face from faces/: here a plain SVG, twice the box, filled in and clipped. */
function Mask() {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      style={{ width: 64, height: 64 }}
    >
      <rect width="32" height="32" rx="7" className="fill-(--agent)" />
      <rect
        x="10"
        y="10"
        width="3.5"
        height="10"
        rx="1.75"
        className="fill-white"
      />
      <rect
        x="18.5"
        y="10"
        width="3.5"
        height="10"
        rx="1.75"
        className="fill-white"
      />
    </svg>
  )
}

export const WithFace: Story = {
  name: "With a face",
  render: () => (
    <ul className="grid gap-3 text-sm">
      <li className="flex items-center gap-2">
        <AgentAvatar hue="tide" size={20} face={<Mask />} status="info" pulse />
        <span className="font-medium">Paid media</span>
        <span className="text-muted-foreground">working</span>
      </li>
      <li className="flex items-center gap-2">
        <AgentAvatar hue="nebula" size={32} face={<Mask />} status="warning" />
        <span className="font-medium">Budget control</span>
        <span className="text-muted-foreground">waiting for you</span>
      </li>
      <li className="flex items-center gap-2">
        <AgentAvatar hue="mars" size={40} face={<Mask />} />
        <span className="font-medium">Data export</span>
      </li>
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const avatars = avatarsIn(canvasElement)
    for (const avatar of avatars) {
      const box = avatar.getBoundingClientRect()
      const slot = avatar.querySelector<HTMLElement>(
        "[data-slot=agent-avatar-face]",
      )
      await expect(slot).toBeInTheDocument()
      await expect(avatar.querySelector("circle")).toBeNull()
      await expect(slot && getComputedStyle(slot).overflow).toBe("hidden")
      const art = slot?.firstElementChild?.getBoundingClientRect()
      await expect([art?.width, art?.height]).toEqual([box.width, box.height])
    }
    const dot = avatars[1].querySelector<HTMLElement>("[data-slot=status-dot]")
    const rect = dot?.getBoundingClientRect()
    await expect(rect).toBeDefined()
    if (!dot || !rect) return
    const top = document.elementFromPoint(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
    )
    await expect(dot.contains(top)).toBe(true)
  },
}

/* The planet grows past the corners, and the status dot stays outside the clip. */
export const Square: Story = {
  name: "Square",
  render: () => (
    <div className="flex items-center gap-4">
      {([14, 16, 20, 24, 32, 40] as const).map((size, index) => (
        <AgentAvatar
          key={size}
          hue={agents[index].hue}
          size={size}
          shape="square"
          status="success"
        />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const avatars = avatarsIn(canvasElement)
    await expect(
      avatars.map((avatar) => avatar.getBoundingClientRect().width),
    ).toEqual([14, 16, 20, 24, 32, 40])
    const planet = avatars[5].querySelector("svg")
    await expect(planet?.getBoundingClientRect().width).toBeGreaterThan(40)
    await expect(
      avatars[5].querySelector("[data-slot=status-dot]"),
    ).toBeVisible()
  },
}
