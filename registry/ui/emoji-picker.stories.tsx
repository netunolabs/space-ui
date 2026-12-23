import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconMoodPlus } from "@tabler/icons-react"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import { Button } from "./button"
import { EmojiPicker } from "./emoji-picker"

const emojis = [
  { emoji: "👍", name: "Thumbs up" },
  { emoji: "👏", name: "Clapping hands" },
  { emoji: "🎉", name: "Party popper" },
  { emoji: "❤️", name: "Red heart" },
  { emoji: "😂", name: "Tears of joy" },
  { emoji: "👀", name: "Eyes" },
  { emoji: "🚀", name: "Rocket" },
  { emoji: "✅", name: "Check mark" },
  { emoji: "🙏", name: "Folded hands" },
  { emoji: "🔥", name: "Fire" },
  { emoji: "💡", name: "Light bulb" },
  { emoji: "🤔", name: "Thinking face" },
]

const meta = {
  title: "Components/Emoji picker",
  component: EmojiPicker,
  tags: ["autodocs"],
  args: {
    emojis,
    onSelect: fn(),
    children: (
      <Button variant="quiet" size="icon-sm" aria-label="Add a reaction">
        <IconMoodPlus />
      </Button>
    ),
  },
  decorators: [
    (Story) => (
      <div className="flex h-44 w-72 items-end p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof EmojiPicker>

export default meta
type Story = StoryObj<typeof meta>

const opened = async () => {
  const dialog = await screen.findByRole("dialog", { name: "Choose an emoji" })
  await waitFor(() => expect(dialog).toBeVisible())
  return within(dialog)
}

export const Default: Story = {
  name: "Default",
  play: async ({ canvasElement, args }) => {
    const trigger = within(canvasElement).getByRole("button")
    await userEvent.click(trigger)
    const grid = await opened()
    await userEvent.click(grid.getByRole("button", { name: "Party popper" }))
    await expect(args.onSelect).toHaveBeenCalledWith("🎉")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() => expect(trigger).toHaveFocus())
  },
}

export const Open: Story = {
  name: "Open",
  args: { defaultOpen: true },
  play: async () => {
    const grid = await opened()
    await expect(grid.getAllByRole("button")).toHaveLength(12)
  },
}

/* One Tab stop; the arrows walk the grid by row and column and stop at the edges. */
export const Keyboard: Story = {
  name: "Keyboard",
  play: async ({ args }) => {
    await userEvent.tab()
    await userEvent.keyboard("{Enter}")
    const grid = await opened()
    const at = (name: string) => grid.getByRole("button", { name })
    await waitFor(() => expect(at("Thumbs up")).toHaveFocus())
    await userEvent.keyboard("{ArrowRight}{ArrowDown}")
    await expect(at("Check mark")).toHaveFocus()
    await userEvent.keyboard("{ArrowDown}")
    await expect(at("Check mark")).toHaveFocus()
    await userEvent.keyboard("{End}")
    await expect(at("Thinking face")).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onSelect).toHaveBeenCalledWith("🤔")
  },
}
