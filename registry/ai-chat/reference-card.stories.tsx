import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconChecklist, IconFileText, IconPhoto } from "@tabler/icons-react"
import { expect, fn, userEvent, within } from "storybook/test"

import { Button } from "@/components/ui/button"
import { IconTile } from "@/components/ui/icon-tile"

import { ReferenceCard } from "./reference-card"
import { StatusLabel } from "./status-label"

const meta = {
  title: "AI Chat/Messages/Reference card",
  component: ReferenceCard,
  tags: ["autodocs"],
  args: {
    icon: <IconFileText stroke={1.75} />,
    title: "Holiday campaign brief",
    detail: "Files · updated yesterday",
    onOpen: fn(),
    className: "w-96 max-w-full",
  },
} satisfies Meta<typeof ReferenceCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  name: "Default",
  play: async ({ canvasElement, args }) => {
    const card = within(canvasElement).getByRole("button", {
      name: "Holiday campaign brief Files · updated yesterday",
    })
    await userEvent.click(card)
    await expect(args.onOpen).toHaveBeenCalledOnce()
  },
}

export const WithStatus: Story = {
  name: "With a status",
  args: {
    icon: <IconChecklist stroke={1.75} />,
    title: "Write the captions for the launch",
    detail: "Tasks · Paid media",
    status: <StatusLabel status="live" />,
  },
}

/* With an `action`, only the button opens: there is never a button inside a button. */
export const WithAction: Story = {
  name: "With an action",
  args: {
    icon: undefined,
    media: (
      <IconTile hue="nebula" size="md">
        <IconPhoto stroke={1.75} />
      </IconTile>
    ),
    title: "3 posts for the week of Dec 14",
    detail: "2 approved, 1 waiting",
    action: (
      <Button size="compact" variant="raised">
        Review
      </Button>
    ),
  },
  play: async ({ canvasElement }) => {
    const buttons = within(canvasElement).getAllByRole("button")
    await expect(buttons).toHaveLength(1)
    await expect(buttons[0]).toHaveAccessibleName("Review")
  },
}
