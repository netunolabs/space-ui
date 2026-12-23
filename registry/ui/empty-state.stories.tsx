import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconMessages } from "@tabler/icons-react"
import { expect, within } from "storybook/test"

import { Button } from "./button"
import { EmptyState } from "./empty-state"

const meta = {
  title: "Components/Empty state",
  component: EmptyState,
  tags: ["autodocs"],
  args: {
    icon: <IconMessages stroke={1.75} />,
    title: "No conversations yet",
    description:
      "Talk to a teammate or an agent, and the conversation stays here.",
    children: <Button size="sm">New conversation</Button>,
  },
  decorators: [
    (Story) => (
      <div className="flex h-80 w-[32rem] max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof EmptyState>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  name: "Default",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText("No conversations yet")).toBeVisible()
    await expect(canvas.getByRole("button")).toBeVisible()
  },
}

export const TitleOnly: Story = {
  name: "Only the title",
  args: {
    icon: undefined,
    title: "Nothing is waiting for you",
    description: undefined,
    children: undefined,
  },
  play: async ({ canvasElement }) => {
    const state = canvasElement.querySelector("[data-slot=empty-state]")
    await expect(state?.children).toHaveLength(1)
  },
}

/* With a border, it holds the place of a list inside a page. */
export const Framed: Story = {
  name: "Framed",
  args: { className: "w-full max-w-none rounded-xl border border-dashed" },
}
