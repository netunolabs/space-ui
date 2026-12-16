import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconAlertTriangle,
  IconCalendarTime,
  IconChartBar,
  IconCircleCheck,
  IconDatabase,
  IconLock,
  IconMessageCircle,
  IconPalette,
  IconPhoto,
  IconSearch,
  IconSend,
  IconWorld,
  IconX,
} from "@tabler/icons-react"
import { expect } from "storybook/test"

import { ShineIcon, Spinner } from "./activity-motion"
import { AgentAvatar } from "./agent-avatar"
import { IconBox } from "./icon-box"

const meta = {
  title: "AI Chat/Base/Icon box",
  component: IconBox,
  tags: ["autodocs"],
  args: { icon: IconChartBar },
  argTypes: {
    tone: {
      control: "select",
      options: [
        "default",
        "inherit",
        "faint",
        "foreground",
        "success",
        "warning",
        "danger",
      ],
    },
  },
} satisfies Meta<typeof IconBox>

export default meta
type Story = StoryObj<typeof meta>

/* The box is 14px and the glyph 16px, stroke 1.75, in the `--icon` color. */
export const Default: Story = {
  name: "Default",
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector<HTMLElement>("[data-slot=icon-box]")
    const glyph = box?.querySelector("svg")
    await expect(box).toHaveAttribute("aria-hidden", "true")
    await expect(box?.getBoundingClientRect().width).toBe(14)
    await expect(glyph?.getBoundingClientRect().width).toBe(16)
    await expect(glyph).toHaveAttribute("stroke-width", "1.75")
  },
}

const tools = [
  { icon: IconDatabase, label: "data" },
  { icon: IconChartBar, label: "metrics" },
  { icon: IconMessageCircle, label: "comments" },
  { icon: IconPhoto, label: "post" },
  { icon: IconPalette, label: "generated image" },
  { icon: IconSearch, label: "search" },
  { icon: IconWorld, label: "page" },
  { icon: IconCalendarTime, label: "schedule" },
  { icon: IconSend, label: "publish" },
  { icon: IconLock, label: "approval" },
]

export const ToolIcons: Story = {
  name: "Tool icons",
  render: () => (
    <ul className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm text-muted-foreground">
      {tools.map((tool) => (
        <li key={tool.label} className="flex h-7 items-center gap-1.5 px-2">
          <IconBox icon={tool.icon} />
          {tool.label}
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const boxes = canvasElement.querySelectorAll("[data-slot=icon-box]")
    await expect(boxes).toHaveLength(tools.length)
    for (const box of boxes) {
      await expect(box).toHaveAttribute("data-tone", "default")
      await expect(box.getBoundingClientRect().width).toBe(14)
    }
  },
}

const tones = [
  { tone: "default", icon: IconChartBar, label: "Default (--icon)" },
  { tone: "faint", icon: IconChartBar, label: "Faint (finished step)" },
  { tone: "foreground", icon: IconChartBar, label: "Card header" },
  { tone: "success", icon: IconCircleCheck, label: "Done" },
  { tone: "warning", icon: IconAlertTriangle, label: "Warning" },
  { tone: "danger", icon: IconX, label: "Error" },
] as const

/* The tone is never the only signal: the word sits next to it. */
export const Tones: Story = {
  name: "Tones",
  render: () => (
    <ul className="grid gap-1 text-sm">
      {tones.map((item) => (
        <li key={item.tone} className="flex h-7 items-center gap-1.5 px-2">
          <IconBox icon={item.icon} tone={item.tone} />
          {item.label}
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const boxes = [...canvasElement.querySelectorAll("[data-slot=icon-box]")]
    await expect(boxes.map((box) => box.getAttribute("data-tone"))).toEqual(
      tones.map((item) => item.tone),
    )
    const [plain, , , success] = boxes
    await expect(getComputedStyle(success).color).not.toBe(
      getComputedStyle(plain).color,
    )
  },
}

/* Without `icon`, the child fills the box: shimmer, spin or the agent's planet. */
export const WithChildren: Story = {
  name: "With a child",
  render: () => (
    <ul className="grid gap-1 text-sm text-muted-foreground">
      <li className="flex h-7 items-center gap-1.5 px-2">
        <IconBox tone="inherit">
          <ShineIcon icon={IconWorld} />
        </IconBox>
        Researching holiday skincare trends
      </li>
      <li className="flex h-7 items-center gap-1.5 px-2">
        <IconBox>
          <Spinner />
        </IconBox>
        Generating a 15 s video for Reels
      </li>
      <li className="flex h-7 items-center gap-1.5 px-2">
        <IconBox>
          <AgentAvatar hue="tide" />
        </IconBox>
        Paid media
      </li>
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const boxes = canvasElement.querySelectorAll("[data-slot=icon-box]")
    await expect(
      boxes[0].querySelector("[data-slot=shine-icon]"),
    ).not.toBeNull()
    await expect(boxes[1].querySelector("[data-slot=spinner]")).not.toBeNull()
    await expect(
      boxes[2].querySelector("[data-slot=agent-avatar]"),
    ).not.toBeNull()
    for (const box of boxes)
      await expect(box).toHaveAttribute("aria-hidden", "true")
  },
}
