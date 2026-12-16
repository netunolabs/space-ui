import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconPhoto } from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { ChangeDiff } from "./change-diff"
import { formatCurrency, formatDay, formatDayTime } from "./chat-format"

const surface = "rounded-xl p-3 ring-1 ring-border"

const captionVerb = {
  running: "Changing the caption of the",
  done: "Changed the caption of the",
  failed: "Change the caption of the",
}

const meta = {
  title: "AI Chat/Work/Before and after change",
  component: ChangeDiff,
  tags: ["autodocs"],
  args: {
    kind: "text",
    verb: captionVerb,
    object: "Holiday Kit carousel",
    objectIcon: IconPhoto,
  },
  argTypes: {
    status: {
      control: "select",
      options: ["running", "done", "error", "stopped", "waiting", "refused"],
    },
  },
  decorators: [
    (Story, { parameters }) => (
      <div
        className={`${parameters.narrow ? "w-[360px]" : "w-[min(784px,calc(100vw-2rem))]"} ${surface}`}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ChangeDiff>

export default meta
type Story = StoryObj<typeof meta>

const header = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=work-row-header]")

const titleOf = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=work-row-title]")

const [from, to] = [1200, 1600].map((value) =>
  formatCurrency(value, { cents: false }),
)

const budget = `${from} → ${to}/day`

const budgetTitle = (verb: string) =>
  `${verb} Holiday 2026 campaign, from ${from} to ${to} a day`

export const Running: Story = {
  name: "Changing (shimmer)",
  render: function Render(args) {
    const [startedAt] = React.useState(() => Date.now() - 16_000)
    return <ChangeDiff {...args} status="running" startedAt={startedAt} />
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvasElement.querySelector("[data-slot=shine-text]"),
    ).toHaveAttribute("data-active")
    const pill = canvasElement.querySelector<HTMLElement>(
      "[data-slot=work-row-pill]",
    )
    await expect(pill?.getBoundingClientRect().height).toBe(20)
    await expect(canvas.getByText("Holiday Kit carousel")).toBeVisible()
    await expect(canvasElement.querySelector("time")).toHaveTextContent(
      /1[67] s/,
    )
  },
}

/* The changed pieces come in del and ins with "removed" and "added" for screen readers. */
export const Done: Story = {
  name: "Changed, with before and after",
  args: {
    status: "done",
    defaultOpen: true,
    tally: (
      <>
        <span className="text-status-success-text">+2</span> hashtags
      </>
    ),
    title: "Changed the caption of the Holiday Kit carousel, plus 2 hashtags",
    text: {
      before: ["A gift ", { removed: "perfect for" }, " the ones you love."],
      after: [
        "A gift ",
        { added: "that cares for" },
        " the ones you love. ",
        { added: "#holidaygift #lumicosmetics" },
      ],
    },
  },
  play: async ({ canvas, canvasElement }) => {
    const removed = canvasElement.querySelector("del")
    await expect(removed).toHaveTextContent("removed: perfect for")
    await expect(removed).toHaveClass("line-through")
    const added = canvasElement.querySelectorAll("ins")
    await expect(added).toHaveLength(2)
    await expect(added[0]).toHaveTextContent("added: that cares for")
    await expect(getComputedStyle(added[0]).textDecorationLine).toBe(
      "underline",
    )
    await expect(canvas.getByText("Before")).toBeVisible()
    await expect(canvas.getByText("After")).toBeVisible()
    const button = canvas.getByRole("button", {
      name: /^Changed the caption of the Holiday Kit carousel \+2 hashtags/,
    })
    await userEvent.click(button)
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(canvas.getByText("After")).toBeVisible())
    button.blur()
  },
}

/* A number: the old one struck through, the arrow and the new one in weight 500. */
export const NumberChanged: Story = {
  name: "Changed a number",
  args: {
    kind: "budget",
    verb: "Changed the budget of the",
    object: "Holiday 2026 campaign",
    objectIcon: undefined,
    status: "done",
    defaultOpen: true,
    tally: budget,
    title: budgetTitle("Changed the budget of the"),
    value: {
      label: "Daily budget",
      from: formatCurrency(1200),
      to: formatCurrency(1600),
      note: `a day, starting ${formatDay("2026-12-10")}`,
    },
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvasElement.querySelector("s")).toHaveTextContent(
      "before: $1,200.00",
    )
    await expect(canvasElement.querySelector("b")).toHaveTextContent(
      "after: $1,600.00",
    )
    await expect(canvas.getByText("a day, starting Thu, Dec 10")).toBeVisible()
  },
}

export const Failed: Story = {
  name: "Failed",
  args: {
    kind: "audience",
    verb: {
      running: "Changing the audience of the",
      done: "Changed the audience of the",
      failed: "Change the audience of the",
    },
    object: "Holiday 2026 campaign",
    objectIcon: undefined,
    status: "error",
    reason:
      "Meta Ads rejected the minimum age of 16 for cosmetics. The audience is still 25 to 44.",
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("failed")).toHaveClass(
      "text-status-danger-text",
    )
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      "Change the audience of the Holiday 2026 campaign: failed",
    )
    const button = canvas.getByRole("button")
    await userEvent.click(button)
    await waitFor(() =>
      expect(canvas.getByText(/minimum age of 16/)).toBeVisible(),
    )
    await userEvent.click(button)
    button.blur()
  },
}

/* A proposal not in effect yet: full strength and an amber coin, without the shimmer. */
export const Waiting: Story = {
  name: "Waiting for approval",
  args: {
    kind: "budget",
    verb: "Waiting for approval to change the budget of the",
    object: "Holiday 2026 campaign",
    objectIcon: undefined,
    status: "waiting",
    tally: budget,
    title: budgetTitle("Waiting for approval to change the budget of the"),
    value: {
      label: "Proposed daily budget",
      from: formatCurrency(1200),
      to: formatCurrency(1600),
      note: "a day",
    },
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      budgetTitle("Waiting for approval to change the budget of the"),
    )
    await expect(header(canvasElement)).toHaveAttribute("data-tone", "strong")
    await expect(
      canvasElement.querySelector("[data-slot=icon-box]"),
    ).toHaveAttribute("data-tone", "warning")
    await expect(
      canvasElement.querySelector("[data-slot=shine-text][data-active]"),
    ).toBeNull()
    const button = canvas.getByRole("button")
    await userEvent.click(button)
    await waitFor(() =>
      expect(canvas.getByText("Proposed daily budget")).toBeVisible(),
    )
    await userEvent.click(button)
    button.blur()
  },
}

export const Refused: Story = {
  name: "Declined",
  args: {
    kind: "schedule",
    verb: {
      running: "Changing the time of the",
      done: "Changed the time of the",
      failed: "Change the time of the",
    },
    object: "Holiday Kit Reel",
    objectIcon: undefined,
    status: "refused",
    tally: `${formatDayTime("2026-12-10T18:00:00-03:00")} → ${formatDayTime("2026-12-11T12:00:00-03:00")}`,
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(canvas.getByText("declined")).toHaveAttribute(
      "data-tone",
      "neutral",
    )
    await expect(header(canvasElement)).toHaveAttribute("data-tone", "finished")
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      "Change the time of the Holiday Kit Reel, Thu, Dec 10, 18:00 → Fri, Dec 11, 12:00: declined",
    )
    await expect(
      canvas.getByText("Thu, Dec 10, 18:00 → Fri, Dec 11, 12:00"),
    ).toBeVisible()
  },
}

export const Unchanged: Story = {
  name: "No difference",
  args: {
    verb: "Reviewed the caption of the",
    object: "Evening routine Reel",
    objectIcon: undefined,
    status: "done",
    defaultOpen: true,
    unchanged: "No change: the caption already followed the brand guide.",
  },
  play: async ({ canvas }) => {
    const note = canvas.getByText(
      "No change: the caption already followed the brand guide.",
    )
    await expect(note).toHaveClass("bg-surface-recessed")
    await expect(getComputedStyle(note).fontSize).toBe("13px")
  },
}

/* The blue object opens the side panel with the detail; the row is static, with no button inside a button. */
export const ObjectLink: Story = {
  name: "Object that opens the panel",
  args: {
    kind: "audience",
    verb: "Changed the audience of the",
    object: "Women 25 to 44, SP ad set",
    objectIcon: undefined,
    status: "done",
    duration: 4,
    onObjectClick: fn(),
  },
  play: async ({ args, canvas }) => {
    const object = canvas.getByRole("button")
    await expect(object).toHaveAccessibleName("Women 25 to 44, SP ad set")
    await expect(object).toHaveClass("text-status-info-text")
    await expect(object).not.toHaveAttribute("aria-expanded")
    await userEvent.click(object)
    await expect(args.onObjectClick).toHaveBeenCalledOnce()
    object.blur()
  },
}

/* With a clickable object the row doesn't open, so the reason for the failure stays in view below, in the nested row. */
export const ObjectLinkFailed: Story = {
  name: "Object that opens the panel, failed",
  args: {
    kind: "audience",
    verb: {
      running: "Changing the audience of the",
      done: "Changed the audience of the",
      failed: "Change the audience of the",
    },
    object: "Women 25 to 44, SP ad set",
    objectIcon: undefined,
    status: "error",
    onObjectClick: fn(),
    reason:
      "Meta Ads rejected the minimum age of 16 for cosmetics. The audience is still 25 to 44.",
  },
  play: async ({ args, canvas, canvasElement }) => {
    const object = canvas.getByRole("button")
    await expect(object).toHaveAccessibleName("Women 25 to 44, SP ad set")
    await expect(object).not.toHaveAttribute("aria-expanded")
    await expect(canvas.getByText("failed")).toHaveClass(
      "text-status-danger-text",
    )
    const reason = canvas.getByText(/minimum age of 16/)
    await expect(reason).toBeVisible()
    await expect(
      reason.closest("[data-slot=work-row-nested]"),
    ).toBeInTheDocument()
    await expect(
      canvasElement.querySelector("[data-slot=change-diff]"),
    ).toContainElement(reason)
    await userEvent.click(object)
    await expect(args.onObjectClick).toHaveBeenCalledOnce()
    await expect(reason).toBeVisible()
    object.blur()
  },
}

/* The reason below doesn't carry the time: the duration stays in the header, and the root gets no stray attribute. */
export const ObjectLinkFailedTimed: Story = {
  name: "Object that opens the panel, failed, with duration",
  args: { ...ObjectLinkFailed.args, duration: 4, id: "audience-change" },
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector("[data-slot=change-diff]")
    await expect(root).toHaveAttribute("id", "audience-change")
    await expect(root).not.toHaveAttribute("duration")
    await expect(
      header(canvasElement)?.querySelector("[data-slot=duration]"),
    ).toHaveTextContent("4 s")
  },
}

/* At 360px the change is cut before the title, and the status word stays inside the card. */
export const Mobile: Story = {
  name: "On a phone",
  parameters: { narrow: true },
  render: () => (
    <div className="grid gap-2">
      <ChangeDiff
        data-testid="refused"
        kind="schedule"
        verb={{
          running: "Changing the time of the",
          done: "Changed the time of the",
          failed: "Change the time of the",
        }}
        object="Holiday Kit Reel"
        status="refused"
        tally={`${formatDayTime("2026-12-10T18:00:00-03:00")} → ${formatDayTime("2026-12-11T12:00:00-03:00")}`}
      />
      <ChangeDiff
        data-testid="waiting"
        kind="budget"
        verb="Waiting for approval to change the budget of the"
        object="Holiday 2026 campaign"
        status="waiting"
        tally={budget}
        title={budgetTitle("Waiting for approval to change the budget of the")}
        value={{
          label: "Proposed daily budget",
          from: formatCurrency(1200),
          to: formatCurrency(1600),
          note: "a day",
        }}
      />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const frame = (
      canvasElement.firstElementChild as HTMLElement
    ).getBoundingClientRect()
    for (const id of ["refused", "waiting"]) {
      const row = canvas.getByTestId(id)
      const title = row.querySelector("[data-slot=work-row-title]")
      const tally = row.querySelector("[data-slot=work-row-tally]")
      await expect(title?.getBoundingClientRect().width).toBeGreaterThanOrEqual(
        96,
      )
      await expect(
        tally?.getBoundingClientRect().right ?? 0,
      ).toBeLessThanOrEqual(frame.right)
    }
    const word = within(canvas.getByTestId("refused")).getByText("declined")
    await expect(word.getBoundingClientRect().right).toBeLessThanOrEqual(
      frame.right - 12,
    )
  },
}
