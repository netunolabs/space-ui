import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"

import { Button, buttonVariants } from "./button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "./popover"

const meta = {
  title: "Components/Dialog",
  component: Dialog,
  tags: ["autodocs"],
} satisfies Meta<typeof Dialog>

export default meta
type Story = StoryObj<typeof meta>

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const field =
  "h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring"

/* The trigger is the space-ui `Button` through `render`. */
export const Default: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>
        Edit post
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit post</DialogTitle>
          <DialogDescription>
            The changes apply to every network the post was scheduled on.
          </DialogDescription>
        </DialogHeader>
        <p className="text-sm">
          Summer collection launch, scheduled for Friday at 10:00.
        </p>
        <DialogFooter>
          <DialogClose className={buttonVariants({ variant: "outline" })}>
            Close
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
}

/* `action` returns a Promise and the dialog only closes when it resolves. Focus
   goes to the first field on open and back to the trigger on close. */
export const WithForm: Story = {
  render: function Render() {
    const [caption, setCaption] = React.useState(
      "The summer collection is here ☀️",
    )
    const [saved, setSaved] = React.useState<string | null>(null)
    return (
      <div className="flex flex-col items-center gap-3">
        <Dialog>
          <DialogTrigger className={buttonVariants()}>
            Edit caption
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit caption</DialogTitle>
              <DialogDescription>
                The caption appears on Instagram and Facebook.
              </DialogDescription>
            </DialogHeader>
            <label className="grid gap-2 text-sm font-medium">
              Caption
              <input
                className={field}
                value={caption}
                onChange={(event) => setCaption(event.target.value)}
              />
            </label>
            <DialogFooter>
              <DialogClose className={buttonVariants({ variant: "outline" })}>
                Cancel
              </DialogClose>
              <DialogClose
                className={buttonVariants()}
                action={async () => {
                  await wait(1200)
                  setSaved(caption)
                }}
              >
                Save
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        {saved && (
          <p className="text-sm text-muted-foreground">Saved: “{saved}”</p>
        )}
      </div>
    )
  },
}

/* Open state controlled from outside: it lives in the app. */
export const Controlled: Story = {
  render: function Render() {
    const [open, setOpen] = React.useState(false)
    return (
      <div className="flex flex-col items-center gap-3">
        <Button onClick={() => setOpen(true)}>Open through state</Button>
        <p className="text-sm text-muted-foreground">open = {String(open)}</p>
        <Dialog open={open} onOpenChange={(next) => setOpen(next)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Campaign paused</DialogTitle>
              <DialogDescription>
                The daily budget was reached at 15:00.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button onClick={() => setOpen(false)}>Got it</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    )
  },
}

/* Nested layers: a Popover inside the Dialog. Esc closes only the top one. */
export const NestedPopover: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger className={buttonVariants({ variant: "outline" })}>
        Set up ad
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Set up ad</DialogTitle>
          <DialogDescription>Audience, budget and run dates.</DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-2 text-sm">
          Audience: Brazil, ages 18–34
          <Popover>
            <PopoverTrigger
              className={buttonVariants({ variant: "link", size: "sm" })}
            >
              What is this?
            </PopoverTrigger>
            <PopoverContent>
              <PopoverTitle>Audience</PopoverTitle>
              <PopoverDescription>
                Who can see the ad. Meta estimates 4.2 million people for this
                segment.
              </PopoverDescription>
            </PopoverContent>
          </Popover>
        </div>
        <DialogFooter>
          <DialogClose className={buttonVariants()}>Done</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
}

/* Long content: the panel scrolls and the header stays at the top. */
export const LongContent: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger className={buttonVariants({ variant: "outline" })}>
        View ad delivery terms
      </DialogTrigger>
      <DialogContent initialFocus="content">
        <DialogHeader>
          <DialogTitle>Ad delivery terms</DialogTitle>
        </DialogHeader>
        {Array.from({ length: 12 }, (_, i) => `term-${i + 1}`).map((id) => (
          <p key={id} className="text-sm text-muted-foreground">
            Ads go through the platform's review before they start running. The
            review usually takes up to 24 hours.
          </p>
        ))}
      </DialogContent>
    </Dialog>
  ),
}
