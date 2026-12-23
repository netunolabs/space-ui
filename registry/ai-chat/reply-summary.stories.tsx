import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, userEvent, within } from "storybook/test"

import { AgentAvatar } from "./agent-avatar"
import { PersonAvatar } from "./person-avatar"
import { ReplySummary } from "./reply-summary"

const meta = {
  title: "AI Chat/Messages/Reply summary",
  component: ReplySummary,
  tags: ["autodocs"],
  args: {
    avatars: (
      <>
        <PersonAvatar name="Ana Ribeiro" size={20} />
        <PersonAvatar name="Leo Martins" size={20} />
        <AgentAvatar hue="tide" size={20} />
      </>
    ),
    label: "3 replies",
    detail: "last one 5 min ago",
    onClick: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-96 max-w-full px-3">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ReplySummary>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  name: "Default",
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole("button", {
      name: /3 replies/,
    })
    await userEvent.click(button)
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
}

/* The count stays whole, and only the detail is cut. */
export const Narrow: Story = {
  name: "In a narrow column",
  args: { detail: "last one from Ana Ribeiro, yesterday at 18:40" },
  decorators: [
    (Story) => (
      <div className="w-52">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole("button")
    await expect(button.getBoundingClientRect().width).toBeLessThanOrEqual(208)
  },
}
