import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconBold,
  IconDeviceFloppy,
  IconItalic,
  IconMoodSmile,
  IconPhoto,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, screen, userEvent, waitFor } from "storybook/test"

import { Button } from "./button"
import {
  Tooltip,
  TooltipContent,
  TooltipShortcut,
  TooltipTrigger,
} from "./tooltip"

const meta = {
  title: "Components/Tooltip",
  component: Tooltip,
  tags: ["autodocs"],
} satisfies Meta<typeof Tooltip>

export default meta
type Story = StoryObj<typeof meta>

/* An icon-only trigger: the tooltip becomes the button's accessible name. */
export const Default: Story = {
  render: () => (
    <Tooltip>
      <TooltipTrigger render={<Button variant="outline" size="icon" />}>
        <IconPhoto />
      </TooltipTrigger>
      <TooltipContent>Add media</TooltipContent>
    </Tooltip>
  ),
}

/* A toolbar: with one open, the next opens right away (without a provider). */
export const Toolbar: Story = {
  render: () => (
    <div className="flex gap-1 rounded-lg border p-1">
      {[
        { label: "Bold", icon: <IconBold />, shortcut: "mod+b" },
        { label: "Italic", icon: <IconItalic />, shortcut: "mod+i" },
        { label: "Emoji", icon: <IconMoodSmile />, shortcut: undefined },
      ].map((tool) => (
        <Tooltip key={tool.label} shortcut={tool.shortcut}>
          <TooltipTrigger render={<Button variant="ghost" size="icon-sm" />}>
            {tool.icon}
          </TooltipTrigger>
          <TooltipContent side="bottom">
            {tool.label}
            {tool.shortcut && <TooltipShortcut />}
          </TooltipContent>
        </Tooltip>
      ))}
    </div>
  ),
}

/* With `hoverableWhenDisabled`, the disabled button is focusable and gets hover; the tooltip goes away once the caption is filled in. */
export const DisabledReason: Story = {
  render: function Render() {
    const [caption, setCaption] = React.useState("")
    const blocked = !caption.trim()
    return (
      <div className="flex flex-col items-start gap-3">
        <input
          aria-label="Caption"
          placeholder="Write the caption"
          className="h-9 w-64 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring"
          value={caption}
          onChange={(event) => setCaption(event.target.value)}
        />
        <Tooltip disabled={!blocked}>
          <TooltipTrigger
            render={
              <Button disabled={blocked} hoverableWhenDisabled>
                <IconDeviceFloppy /> Publish
              </Button>
            }
          />
          <TooltipContent side="right">Add a caption to publish</TooltipContent>
        </Tooltip>
      </div>
    )
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Publish" })
    await expect(button).toHaveAttribute("aria-disabled", "true")
    await userEvent.hover(button)
    const tooltip = await screen.findByRole("tooltip")
    await waitFor(() =>
      expect(tooltip).toHaveTextContent("Add a caption to publish"),
    )
    await userEvent.unhover(button)
  },
}
