import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconLayoutGrid, IconList } from "@tabler/icons-react"
import * as React from "react"
import { expect, userEvent, waitFor } from "storybook/test"

import { Button } from "./button"
import { Field, FieldLabel } from "./field"
import { SegmentedControl, SegmentedControlItem } from "./segmented-control"

const meta = {
  title: "Components/SegmentedControl",
  component: SegmentedControl,
  tags: ["autodocs"],
} satisfies Meta<typeof SegmentedControl>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <SegmentedControl aria-label="Period" defaultValue="7d">
      <SegmentedControlItem value="24h">24h</SegmentedControlItem>
      <SegmentedControlItem value="7d">7 days</SegmentedControlItem>
      <SegmentedControlItem value="30d">30 days</SegmentedControlItem>
      <SegmentedControlItem value="90d">90 days</SegmentedControlItem>
    </SegmentedControl>
  ),
}

export const WithIcons: Story = {
  render: () => (
    <SegmentedControl aria-label="View" defaultValue="grid">
      <SegmentedControlItem value="grid" aria-label="Grid">
        <IconLayoutGrid />
      </SegmentedControlItem>
      <SegmentedControlItem value="list" aria-label="List">
        <IconList />
      </SegmentedControlItem>
    </SegmentedControl>
  ),
}

const tokenBackground = (root: HTMLElement, className: string) => {
  const probe = document.createElement("span")
  probe.className = className
  root.append(probe)
  const { backgroundColor } = getComputedStyle(probe)
  probe.remove()
  return backgroundColor
}

/* Without a track, for card headers: 28px, 13px and the chosen one in `--state-active`. */
export const Compact: Story = {
  name: "Compact (28px)",
  render: () => (
    <div className="flex w-96 flex-col gap-4">
      <div className="flex items-center gap-2 rounded-xl border px-3 py-2">
        <span className="text-sm font-medium">Content calendar</span>
        <SegmentedControl
          size="compact"
          aria-label="View"
          defaultValue="week"
          className="ml-auto"
        >
          <SegmentedControlItem value="week">Week</SegmentedControlItem>
          <SegmentedControlItem value="month">Month</SegmentedControlItem>
          <SegmentedControlItem value="list">List</SegmentedControlItem>
        </SegmentedControl>
      </div>
      <SegmentedControl aria-label="Period" defaultValue="7d">
        <SegmentedControlItem value="7d">7 days</SegmentedControlItem>
        <SegmentedControlItem value="30d">30 days</SegmentedControlItem>
      </SegmentedControl>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const [compact, regular] = canvas.getAllByRole("radiogroup")
    const week = canvas.getByRole("radio", { name: "Week" })
    const month = canvas.getByRole("radio", { name: "Month" })
    const indicator = compact.querySelector(
      "[data-slot=segmented-control-indicator]",
    ) as HTMLElement
    const active = tokenBackground(canvasElement, "bg-state-active")
    await expect(compact).toHaveAttribute("data-size", "compact")
    await expect(compact.getBoundingClientRect().height).toBe(28)
    await expect(getComputedStyle(compact).backgroundColor).toBe(
      "rgba(0, 0, 0, 0)",
    )
    await expect(getComputedStyle(week).fontSize).toBe("13px")
    await expect(getComputedStyle(week).fontWeight).toBe("400")
    await expect(getComputedStyle(indicator).backgroundColor).toBe(active)
    await expect(getComputedStyle(indicator).boxShadow).toBe("none")
    await userEvent.click(month)
    await expect(month).toBeChecked()
    await waitFor(() =>
      expect(indicator.getBoundingClientRect().left).toBeCloseTo(
        month.getBoundingClientRect().left,
        0,
      ),
    )
    await expect(regular).toHaveAttribute("data-size", "default")
    await expect(regular.getBoundingClientRect().height).toBe(36)
    await expect(getComputedStyle(regular).backgroundColor).not.toBe(
      "rgba(0, 0, 0, 0)",
    )
    month.blur()
  },
}

export const Vertical: Story = {
  render: () => (
    <SegmentedControl
      aria-label="Format"
      defaultValue="feed"
      orientation="vertical"
    >
      <SegmentedControlItem value="feed">Feed</SegmentedControlItem>
      <SegmentedControlItem value="stories">Stories</SegmentedControlItem>
      <SegmentedControlItem value="reels">Reels</SegmentedControlItem>
    </SegmentedControl>
  ),
}

export const Disabled: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <SegmentedControl aria-label="Format" defaultValue="feed" disabled>
        <SegmentedControlItem value="feed">Feed</SegmentedControlItem>
        <SegmentedControlItem value="reels">Reels</SegmentedControlItem>
      </SegmentedControl>
      <SegmentedControl aria-label="Format" defaultValue="feed">
        <SegmentedControlItem value="feed">Feed</SegmentedControlItem>
        <SegmentedControlItem value="reels" disabled>
          Reels (video only)
        </SegmentedControlItem>
      </SegmentedControl>
    </div>
  ),
}

export const Controlled: Story = {
  render: function Controlled() {
    const [value, setValue] = React.useState<"feed" | "stories" | "reels">(
      "feed",
    )
    return (
      <div className="flex flex-col gap-2">
        <SegmentedControl
          aria-label="Format"
          value={value}
          onValueChange={(next) => next && setValue(next)}
        >
          <SegmentedControlItem value="feed">Feed</SegmentedControlItem>
          <SegmentedControlItem value="stories">Stories</SegmentedControlItem>
          <SegmentedControlItem value="reels">Reels</SegmentedControlItem>
        </SegmentedControl>
        <p className="text-sm text-muted-foreground">Format: {value}</p>
      </div>
    )
  },
}

export const InNativeForm: Story = {
  render: function InNativeForm() {
    const [sent, setSent] = React.useState("")
    return (
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          setSent(String(new FormData(event.currentTarget).get("format")))
        }}
      >
        <Field name="format">
          <FieldLabel>Post format</FieldLabel>
          <SegmentedControl defaultValue="feed">
            <SegmentedControlItem value="feed">Feed</SegmentedControlItem>
            <SegmentedControlItem value="stories">Stories</SegmentedControlItem>
            <SegmentedControlItem value="reels">Reels</SegmentedControlItem>
          </SegmentedControl>
        </Field>
        <Button type="submit" size="sm" className="self-start">
          Save
        </Button>
        {sent && <p className="text-sm">format = {sent}</p>}
      </form>
    )
  },
}
