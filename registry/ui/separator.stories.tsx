import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"

import { Button } from "./button"
import { Separator, SeparatorLabel } from "./separator"

const meta = {
  title: "Components/Separator",
  component: Separator,
  tags: ["autodocs"],
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof Separator>

export default meta
type Story = StoryObj<typeof meta>

export const Horizontal: Story = {
  render: () => (
    <div className="grid gap-4 text-sm">
      <p>Summer collection</p>
      <Separator />
      <p className="text-muted-foreground">12 posts, 3 ads</p>
    </div>
  ),
  play: async ({ canvas }) => {
    const line = canvas.getByRole("separator")
    await expect(line).toHaveAttribute("data-orientation", "horizontal")
    await expect(line.getBoundingClientRect().height).toBe(1)
    await expect(line.getBoundingClientRect().width).toBe(320)
  },
}

/* In a row, the line takes the height of the tallest item. */
export const Vertical: Story = {
  render: () => (
    <div className="flex h-10 items-center gap-4 text-sm">
      <span>24 posts</span>
      <Separator orientation="vertical" />
      <span>1,280 clicks</span>
    </div>
  ),
  play: async ({ canvas }) => {
    const line = canvas.getByRole("separator")
    await expect(line).toHaveAttribute("aria-orientation", "vertical")
    await expect(line.getBoundingClientRect().height).toBe(40)
    await expect(line.getBoundingClientRect().width).toBe(1)
  },
}

/* The word already separates the two ways, so a screen reader skips the lines. */
export const WithLabel: Story = {
  render: () => (
    <div className="grid gap-5">
      <Button variant="outline">Continue with SSO</Button>
      <SeparatorLabel>or</SeparatorLabel>
      <Button>Continue with email</Button>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("or")).toBeVisible()
    await expect(canvas.queryByRole("separator")).toBeNull()
    const [before, after] = Array.from(
      canvasElement.querySelectorAll("[data-slot=separator]"),
      (line) => line.getBoundingClientRect().width,
    )
    await expect(before).toBe(after)
    await expect(before).toBeGreaterThan(100)
  },
}

/* A short line: the width comes from `className`. */
export const Short: Story = {
  render: () => (
    <div className="grid justify-items-center gap-3 text-center text-sm">
      <p>No account yet? Create one.</p>
      <Separator decorative className="data-[orientation=horizontal]:w-10" />
      <p className="text-muted-foreground">
        By continuing, you accept the terms.
      </p>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const line = canvasElement.querySelector("[data-slot=separator]")
    await expect(line?.getBoundingClientRect().width).toBe(40)
  },
}
