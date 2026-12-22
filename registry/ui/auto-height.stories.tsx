import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { AutoHeight } from "./auto-height"
import { Button } from "./button"
import { Card } from "./card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog"

const meta = {
  title: "Components/AutoHeight",
  component: AutoHeight,
  tags: ["autodocs"],
} satisfies Meta<typeof AutoHeight>

export default meta
type Story = StoryObj<typeof meta>

function Steps({ duration }: { duration?: number }) {
  const [long, setLong] = React.useState(false)
  return (
    <AutoHeight duration={duration}>
      <div className="grid gap-3 text-sm">
        <Button
          size="sm"
          variant="outline"
          className="justify-self-start"
          onClick={() => setLong(!long)}
        >
          {long ? "Show less" : "Show more"}
        </Button>
        {long && <p className="h-40">Three campaigns reached the goal.</p>}
      </div>
    </AutoHeight>
  )
}

const box = (root: ParentNode) =>
  root.querySelector<HTMLElement>("[data-slot=auto-height]") as HTMLElement

/* The box goes through heights between the two, and at rest it has no height or clipping of its own. */
export const Default: Story = {
  render: () => (
    <Card className="w-80">
      <Steps duration={400} />
    </Card>
  ),
  play: async ({ canvas, canvasElement }) => {
    const node = box(canvasElement)
    await expect(node.getAnimations()).toHaveLength(0)
    const start = node.offsetHeight
    await userEvent.click(canvas.getByRole("button", { name: "Show more" }))
    await waitFor(() => expect(node).toHaveAttribute("data-resizing"))
    await expect(node.offsetHeight).toBeLessThan(start + 172)
    await waitFor(() => expect(node).not.toHaveAttribute("data-resizing"))
    await expect(node.offsetHeight).toBe(start + 172)
    await expect(getComputedStyle(node).overflow).toBe("visible")
    await expect(node.style.height).toBe("")
  },
}

/* The dialog has the height of its content, so it follows the animation and stays centered. */
export const InDialog: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>
        Open report
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Weekly report</DialogTitle>
          <DialogDescription>From Monday to Sunday.</DialogDescription>
        </DialogHeader>
        <Steps />
      </DialogContent>
    </Dialog>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Open report" }))
    const dialog = await within(document.body).findByRole("dialog")
    const before = dialog.offsetHeight
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Show more" }),
    )
    await waitFor(() => {
      const { top, bottom } = dialog.getBoundingClientRect()
      expect(dialog.offsetHeight).toBe(before + 172)
      expect(Math.abs(top - (window.innerHeight - bottom))).toBeLessThan(2)
    })
  },
}

/* Under `data-motion="reduce"` (or the system setting) the height changes at once. */
export const ReducedMotion: Story = {
  render: () => (
    <div data-motion="reduce" className="w-80">
      <Steps duration={5000} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const node = box(canvasElement)
    const start = node.offsetHeight
    await userEvent.click(canvas.getByRole("button", { name: "Show more" }))
    await expect(node.offsetHeight).toBe(start + 172)
    await expect(node.getAnimations()).toHaveLength(0)
  },
}
