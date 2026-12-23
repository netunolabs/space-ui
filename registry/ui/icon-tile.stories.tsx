import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconCalendar,
  IconChartBar,
  IconFlag,
  IconFolder,
  IconPalette,
  IconRocket,
  IconUsers,
} from "@tabler/icons-react"
import { expect } from "storybook/test"

import { IconTile } from "./icon-tile"

const hues = [
  { hue: "graphite", icon: IconFolder },
  { hue: "uranus", icon: IconRocket },
  { hue: "tide", icon: IconChartBar },
  { hue: "nebula", icon: IconPalette },
  { hue: "saturn", icon: IconCalendar },
  { hue: "aurora", icon: IconUsers },
  { hue: "mars", icon: IconFlag },
] as const

const meta = {
  title: "Components/Icon tile",
  component: IconTile,
  tags: ["autodocs"],
  args: { hue: "uranus", size: "md", children: <IconRocket stroke={1.75} /> },
} satisfies Meta<typeof IconTile>

export default meta
type Story = StoryObj<typeof meta>

const tilesIn = (root: HTMLElement) => [
  ...root.querySelectorAll<HTMLElement>("[data-slot=icon-tile]"),
]

export const Default: Story = {
  name: "Default",
  play: async ({ canvasElement }) => {
    const [tile] = tilesIn(canvasElement)
    await expect(tile).toHaveAttribute("aria-hidden", "true")
    await expect(tile.getBoundingClientRect().width).toBe(36)
  },
}

export const Hues: Story = {
  name: "Colors and sizes",
  render: () => (
    <div className="grid gap-3">
      {(["sm", "md", "lg"] as const).map((size) => (
        <div key={size} className="flex items-center gap-3">
          {hues.map(({ hue, icon: Glyph }) => (
            <IconTile key={hue} hue={hue} size={size}>
              <Glyph stroke={1.75} />
            </IconTile>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const tiles = tilesIn(canvasElement)
    const widths = tiles.map((tile) => tile.getBoundingClientRect().width)
    await expect(new Set(widths)).toEqual(new Set([20, 36, 48]))
    const colors = tiles.slice(0, 7).map((tile) => getComputedStyle(tile).color)
    await expect(new Set(colors).size).toBe(7)
  },
}

export const Emoji: Story = {
  name: "With an emoji",
  render: () => (
    <div className="flex items-center gap-3">
      {(["sm", "md", "lg"] as const).map((size) => (
        <IconTile key={size} hue="saturn" size={size}>
          🎉
        </IconTile>
      ))}
    </div>
  ),
}
