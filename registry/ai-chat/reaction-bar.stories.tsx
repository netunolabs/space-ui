import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconMoodPlus } from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, screen, userEvent, within } from "storybook/test"

import { EmojiPicker } from "@/components/ui/emoji-picker"

import { IconAction } from "./icon-action"
import {
  type Reaction,
  ReactionBar,
  type ReactionBarProps,
} from "./reaction-bar"

const emojis = [
  { emoji: "👍", name: "Thumbs up" },
  { emoji: "🎉", name: "Party popper" },
  { emoji: "👀", name: "Eyes" },
]

const toggled = (items: readonly Reaction[], emoji: string): Reaction[] => {
  const found = items.find((item) => item.emoji === emoji)
  if (!found) return [...items, { emoji, count: 1, mine: true }]
  const count = found.count + (found.mine ? -1 : 1)
  return items
    .map((item) => (item === found ? { emoji, count, mine: !item.mine } : item))
    .filter((item) => item.count > 0)
}

function Live({ items: initial, onToggle, ...props }: ReactionBarProps) {
  const [items, setItems] = React.useState(initial)
  const toggle = (emoji: string) => {
    setItems((now) => toggled(now, emoji))
    onToggle(emoji)
  }
  return (
    <ReactionBar {...props} items={items} onToggle={toggle}>
      <EmojiPicker emojis={emojis} onSelect={toggle}>
        <IconAction label="Add a reaction" icon={IconMoodPlus} size="xs" />
      </EmojiPicker>
    </ReactionBar>
  )
}

const meta = {
  title: "AI Chat/Messages/Reaction bar",
  component: ReactionBar,
  tags: ["autodocs"],
  args: {
    items: [
      { emoji: "👍", count: 3, mine: true },
      { emoji: "🎉", count: 1 },
    ],
    onToggle: fn(),
  },
  render: (args) => (
    <div className="flex h-32 items-end">
      <Live {...args} />
    </div>
  ),
} satisfies Meta<typeof ReactionBar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  name: "Default",
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const thumbs = canvas.getByRole("button", { name: "👍, 3 reactions" })
    await expect(thumbs).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(thumbs)
    await expect(args.onToggle).toHaveBeenCalledWith("👍")
    await expect(
      canvas.getByRole("button", { name: "👍, 2 reactions" }),
    ).toHaveAttribute("aria-pressed", "false")
    await userEvent.click(
      canvas.getByRole("button", { name: "🎉, 1 reaction" }),
    )
    await expect(
      canvas.getByRole("button", { name: "🎉, 2 reactions" }),
    ).toHaveAttribute("aria-pressed", "true")
  },
}

export const AddingOne: Story = {
  name: "Adding one",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(
      canvas.getByRole("button", { name: "Add a reaction" }),
    )
    await userEvent.click(await screen.findByRole("button", { name: "Eyes" }))
    await expect(
      canvas.getByRole("button", { name: "👀, 1 reaction" }),
    ).toHaveAttribute("aria-pressed", "true")
  },
}
