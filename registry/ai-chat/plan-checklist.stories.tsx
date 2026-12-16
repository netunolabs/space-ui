import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor } from "storybook/test"

import { PlanChecklist, type PlanItem, PlanItemList } from "./plan-checklist"

const frame = (width: string) => `${width} rounded-xl p-3 ring-1 ring-border`

const weekPlan: PlanItem[] = [
  { id: "read", text: "Read the week's metrics", status: "done" },
  { id: "pick", text: "Pick the 3 best posts", status: "active" },
  { id: "summary", text: "Write the summary", status: "pending" },
  {
    id: "ideas",
    text: "Suggest ideas for the coming week",
    status: "pending",
  },
]

const meta = {
  title: "AI Chat/Work/Plan checklist",
  component: PlanChecklist,
  tags: ["autodocs"],
  args: { items: weekPlan, status: "running" },
  argTypes: {
    status: { control: "inline-radio", options: ["running", "done"] },
  },
  decorators: [
    (Story, { parameters }) => (
      <div
        className={frame(
          parameters.narrow ? "w-[360px]" : "w-[min(784px,calc(100vw-2rem))]",
        )}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PlanChecklist>

export default meta
type Story = StoryObj<typeof meta>

const header = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=work-row-header]") as HTMLElement

const item = (root: HTMLElement, status: string) =>
  root.querySelector<HTMLElement>(
    `[data-slot=plan-item][data-status=${status}]`,
  ) as HTMLElement

const glyphColor = (row: HTMLElement) =>
  getComputedStyle(row.querySelector("svg") as SVGElement).color

/* The verb shines, the active item shows in the title and stands out in the list; the body starts open. */
export const Updating: Story = {
  name: "Updating the plan (shine)",
  args: {
    explanation:
      "I pick by saves, not likes: that's what sold the most in November.",
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", {
      name: "Updating the plan Pick the 3 best posts",
    })
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await expect(button).toHaveAttribute("data-tone", "live")
    await expect(
      button.querySelector("[data-slot=shine-text]"),
    ).toHaveAttribute("data-active")
    await expect(canvas.getByRole("list")).toBeVisible()
    await expect(canvas.getAllByRole("listitem")).toHaveLength(4)
    await userEvent.click(button)
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await waitFor(() => expect(canvas.queryByRole("list")).toBeNull())
    button.focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(canvas.getByRole("list")).toBeVisible())
    button.blur()
  },
}

/* When finished, it dims and swaps the item for the count; collapsed, the list leaves the DOM. */
export const Updated: Story = {
  name: "Plan updated (dimmed)",
  args: {
    status: "done",
    items: [
      { id: "read", text: "Read the week's metrics", status: "done" },
      { id: "pick", text: "Pick the 3 best posts", status: "done" },
      { id: "summary", text: "Write the summary", status: "active" },
      {
        id: "ideas",
        text: "Suggest ideas for the coming week",
        status: "pending",
      },
    ],
  },
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("button", {
      name: "Updated the plan 2 of 4 done",
    })
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await expect(button).toHaveAttribute("data-tone", "finished")
    await expect(canvas.queryByRole("list")).toBeNull()
    await expect(
      header(canvasElement).querySelector(
        "[data-slot=shine-text][data-active]",
      ),
    ).toBeNull()
    await expect(
      canvasElement.querySelector("[data-slot=work-row-title]"),
    ).toHaveAttribute("title", "Updated the plan: 2 of 4 done")
    await userEvent.click(button)
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await waitFor(() => expect(canvas.getByRole("list")).toBeVisible())
    await expect(canvas.getAllByRole("listitem")).toHaveLength(4)
    await userEvent.click(button)
    await waitFor(() => expect(canvas.queryByRole("list")).toBeNull())
    button.blur()
  },
}

/* An item alone: the empty, dimmed square, and the word for the screen reader. */
export const ItemPending: Story = {
  name: "Pending item",
  render: () => (
    <PlanItemList
      aria-label="Plan"
      items={[{ text: "Write the summary", status: "pending" }]}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const row = item(canvasElement, "pending")
    await expect(canvas.getByRole("listitem")).toHaveTextContent(
      "Write the summary, pending",
    )
    await expect(canvas.getByText(", pending")).toHaveClass("sr-only")
    await expect(row).toHaveClass("text-muted-foreground")
    await expect(getComputedStyle(row).paddingTop).toBe("2px")
    await expect(row.querySelector("svg")?.getBoundingClientRect().width).toBe(
      14,
    )
  },
}

/* Highlighted: the page background with the control shadow, 500 weight text with shine. */
export const ItemActive: Story = {
  name: "Item in progress",
  render: () => (
    <PlanItemList
      aria-label="Plan"
      items={[{ text: "Pick the 3 best posts", status: "active" }]}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const row = item(canvasElement, "active")
    await expect(canvas.getByRole("listitem")).toHaveTextContent(
      "Pick the 3 best posts, in progress",
    )
    await expect(row.querySelector("[data-slot=shine-text]")).toHaveAttribute(
      "data-active",
    )
    await expect(getComputedStyle(row).boxShadow).not.toBe("none")
    await expect(getComputedStyle(row).fontWeight).toBe("500")
    await expect(getComputedStyle(row).paddingTop).toBe("4px")
  },
}

/* Done: the square checked in green and the text struck through and dimmed. */
export const ItemDone: Story = {
  name: "Done item",
  render: () => (
    <PlanItemList
      aria-label="Plan"
      items={[{ text: "Read the week's metrics", status: "done" }]}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const row = item(canvasElement, "done")
    await expect(canvas.getByRole("listitem")).toHaveTextContent(
      "Read the week's metrics, done",
    )
    await expect(
      getComputedStyle(canvas.getByText("Read the week's metrics"))
        .textDecorationLine,
    ).toBe("line-through")
    await expect(row).toHaveClass("text-faint-foreground")
    await expect(glyphColor(row)).not.toBe(getComputedStyle(row).color)
  },
}

/* A failed step tints the row red and the header counts the failure. */
export const ItemFailed: Story = {
  name: "Failed item",
  args: {
    status: "done",
    defaultOpen: true,
    items: [
      {
        text: "Read the week's metrics on Instagram",
        status: "done",
      },
      { text: "Read the week's metrics on Meta Ads", status: "done" },
      {
        text: "Read the TikTok metrics: the account asked to log in again",
        status: "failed",
      },
      { text: "Pick the 3 best posts", status: "active" },
      { text: "Write the summary", status: "pending" },
    ],
  },
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("button", {
      name: "Updated the plan 2 of 5 done 1 failed",
    })
    await expect(button).toHaveAttribute("aria-expanded", "true")
    const word = canvas.getByText("1 failed")
    await expect(word).toHaveClass("text-status-danger-text")
    const row = item(canvasElement, "failed")
    await expect(row).toHaveTextContent(/asked to log in again, failed$/)
    await expect(row).toHaveClass("text-status-danger-text")
    await expect(getComputedStyle(row).backgroundColor).not.toBe(
      "rgba(0, 0, 0, 0)",
    )
  },
}

/* At 360px the header uses the short summary; the long item truncates and the `title` keeps the whole text. */
export const Mobile: Story = {
  name: "On a phone",
  parameters: { narrow: true },
  args: {
    items: [
      {
        text: "Read the week's metrics on Instagram and Meta Ads",
        status: "done",
      },
      {
        text: "Write the summary with the 3 best posts and what they have in common",
        summary: "Write the summary",
        status: "active",
      },
      { text: "Suggest ideas", status: "pending" },
    ],
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole("button", {
        name: "Updating the plan Write the summary",
      }),
    ).toHaveAttribute("aria-expanded", "true")
    const heading = canvasElement.querySelector(
      "[data-slot=work-row-title]",
    ) as HTMLElement
    await expect(heading.scrollWidth).toBeLessThanOrEqual(heading.clientWidth)
    const text = item(canvasElement, "active").querySelector<HTMLElement>(
      "[data-slot=shine-text]",
    ) as HTMLElement
    await expect(text.scrollWidth).toBeGreaterThan(text.clientWidth)
    await expect(text).toHaveAttribute(
      "title",
      "Write the summary with the 3 best posts and what they have in common",
    )
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
      canvasElement.clientWidth + 1,
    )
  },
}

/* A plan that ends collapses by itself; one that runs again opens back up. */
function FinishingPlan(props: React.ComponentProps<typeof PlanChecklist>) {
  const [running, setRunning] = React.useState(true)
  React.useEffect(() => {
    const timer = window.setTimeout(setRunning, 400, false)
    return () => window.clearTimeout(timer)
  }, [])
  return (
    <div className="grid gap-2">
      <PlanChecklist {...props} status={running ? "running" : "done"} />
      <PlanChecklist {...props} status={running ? "done" : "running"} />
    </div>
  )
}

export const FinishesAndCollapses: Story = {
  name: "Ends and collapses by itself",
  render: (args) => <FinishingPlan {...args} />,
  play: async ({ canvas }) => {
    const [first, second] = canvas.getAllByRole("button")
    await expect(first).toHaveAttribute("aria-expanded", "true")
    await expect(second).toHaveAttribute("aria-expanded", "false")
    await waitFor(() => expect(first).toHaveAttribute("aria-expanded", "false"))
    await expect(first).toHaveAccessibleName(/^Updated the plan/)
    await expect(second).toHaveAttribute("aria-expanded", "true")
    await expect(second).toHaveAccessibleName(/^Updating the plan/)
  },
}
