import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"

import { Button, buttonVariants } from "./button"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "./popover"

const meta = {
  title: "Components/Popover",
  component: Popover,
  tags: ["autodocs"],
} satisfies Meta<typeof Popover>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>
        Post metrics
      </PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>Last 24 hours</PopoverTitle>
        <PopoverDescription>
          3,240 impressions, 412 likes and 38 comments.
        </PopoverDescription>
      </PopoverContent>
    </Popover>
  ),
}

/* A short form: the focus enters the field and Esc goes back to the trigger. */
export const WithForm: Story = {
  render: function Render() {
    const [budget, setBudget] = React.useState("50")
    return (
      <Popover>
        <PopoverTrigger className={buttonVariants({ variant: "outline" })}>
          Daily budget: $ {budget}
        </PopoverTrigger>
        <PopoverContent side="bottom" align="start">
          <PopoverTitle>Daily budget</PopoverTitle>
          <label className="grid gap-2 text-sm">
            Amount in dollars
            <input
              type="number"
              min={1}
              className="h-9 rounded-lg border border-input bg-background px-3 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring"
              value={budget}
              onChange={(event) => setBudget(event.target.value)}
            />
          </label>
          <PopoverClose className={buttonVariants({ size: "sm" })}>
            Apply
          </PopoverClose>
        </PopoverContent>
      </Popover>
    )
  },
}

export const Sides: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-2">
      {(["top", "right", "bottom", "left"] as const).map((side) => (
        <Popover key={side}>
          <PopoverTrigger className={buttonVariants({ variant: "outline" })}>
            {side}
          </PopoverTrigger>
          <PopoverContent side={side} className="w-48">
            <PopoverDescription>Opens at “{side}”.</PopoverDescription>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  ),
}

export const Controlled: Story = {
  render: function Render() {
    const [open, setOpen] = React.useState(false)
    return (
      <div className="flex flex-col items-center gap-3">
        <Popover open={open} onOpenChange={(next) => setOpen(next)}>
          <PopoverTrigger className={buttonVariants({ variant: "outline" })}>
            Timing tip
          </PopoverTrigger>
          <PopoverContent>
            <PopoverTitle>Best time</PopoverTitle>
            <PopoverDescription>
              Your audience engages most on Tuesdays, between 19:00 and 21:00.
            </PopoverDescription>
          </PopoverContent>
        </Popover>
        <p className="text-sm text-muted-foreground">open = {String(open)}</p>
      </div>
    )
  },
}
