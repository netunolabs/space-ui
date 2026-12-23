import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconArrowLeft, IconRocket } from "@tabler/icons-react"
import { expect, within } from "storybook/test"

import { IconAction } from "@/components/ui/ai-chat/icon-action"
import { Button } from "@/components/ui/button"
import { IconTile } from "@/components/ui/icon-tile"

import { PageHeader } from "./page-header"

const meta = {
  title: "App/Shell/Page header",
  component: PageHeader,
  tags: ["autodocs"],
  args: {
    icon: (
      <IconTile hue="uranus">
        <IconRocket stroke={1.75} />
      </IconTile>
    ),
    title: "Holiday campaign",
    about: "Sell out the Holiday Kit by December 20",
    children: <Button size="compact">Invite</Button>,
  },
  decorators: [
    (Story) => (
      <div className="w-[56rem]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PageHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  name: "Default",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const header = canvas.getByRole("banner")
    await expect(header.getBoundingClientRect().height).toBe(44)
    await expect(canvas.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Holiday campaign",
    )
  },
}

/* The line about the page leaves, and the actions stay on the right. */
export const Narrow: Story = {
  name: "Narrow",
  args: {
    leading: <IconAction label="Back" icon={IconArrowLeft} />,
    title: "Holiday campaign for the stores in the south",
  },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText(/Sell out/)).not.toBeVisible()
    await expect(canvas.getByRole("button", { name: "Invite" })).toBeVisible()
  },
}
