import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"

import {
  formatCompact,
  formatCurrency,
  formatDay,
  formatDayTime,
  formatPercent,
} from "./chat-format"
import { type PublishStatus, StatusLabel } from "./status-label"

const meta = {
  title: "AI Chat/States/Status label",
  component: StatusLabel,
  tags: ["autodocs"],
  argTypes: {
    status: {
      control: "select",
      options: [
        "draft",
        "queued",
        "pending-approval",
        "approved",
        "scheduled",
        "published",
        "live",
        "paused",
        "failed",
        "needs-you",
      ],
    },
    tone: {
      control: "select",
      options: ["neutral", "info", "success", "warning", "danger"],
    },
  },
} satisfies Meta<typeof StatusLabel>

export default meta
type Story = StoryObj<typeof meta>

const checkWord = (word: string) =>
  async function play({ canvasElement }: { canvasElement: HTMLElement }) {
    const label = canvasElement.querySelector("[data-slot=status-label]")
    await expect(label).toHaveTextContent(word)
    for (const mark of label?.querySelectorAll("svg, [data-slot=status-dot]") ??
      [])
      await expect(mark).toHaveAttribute("aria-hidden", "true")
  }

export const Draft: Story = {
  name: "Draft",
  args: { status: "draft" },
  play: checkWord("Draft"),
}

export const Queued: Story = {
  name: "Queued",
  args: { status: "queued" },
  play: checkWord("Queued"),
}

const SCHEDULED_AT = "2026-12-11T18:00:00-03:00"
const SCHEDULED = `Scheduled · ${formatDayTime(SCHEDULED_AT)}`

const markOf = (root: HTMLElement) =>
  root.querySelector("[data-slot=status-label] > svg")

/* The day and time fit in full. */
export const Scheduled: Story = {
  name: "Scheduled",
  args: { status: "scheduled", children: SCHEDULED },
  play: async (context) => {
    await checkWord("Scheduled · Fri, Dec 11, 18:00")(context)
    const text = context.canvasElement.querySelector(
      "[data-slot=status-label] > span:last-child",
    )
    await expect(text?.scrollWidth).toBeLessThanOrEqual(text?.clientWidth ?? 0)
  },
}

/* With `at`, the preset adds the day and time to the word. */
export const ScheduledAt: Story = {
  name: "Scheduled with a date",
  args: { status: "scheduled", at: SCHEDULED_AT },
  play: async (context) => {
    await checkWord("Scheduled · Fri, Dec 11, 18:00")(context)
    await expect(
      context.canvasElement.querySelector("[data-slot=status-label]"),
    ).toHaveAttribute("title", "Scheduled · Fri, Dec 11, 18:00")
  },
}

/* Amber with the clock: the post waits for someone to approve it. */
export const PendingApproval: Story = {
  name: "Waiting for approval",
  args: { status: "pending-approval" },
  play: async (context) => {
    await checkWord("Waiting for approval")(context)
    const label = context.canvasElement.querySelector(
      "[data-slot=status-label]",
    )
    await expect(label).toHaveAttribute("data-tone", "warning")
    await expect(markOf(context.canvasElement)).toHaveClass("tabler-icon-clock")
  },
}

export const Approved: Story = {
  name: "Approved",
  args: { status: "approved" },
  play: async (context) => {
    await checkWord("Approved")(context)
    await expect(markOf(context.canvasElement)).toHaveClass("tabler-icon-check")
  },
}

export const Published: Story = {
  name: "Published",
  args: { status: "published" },
  play: checkWord("Published"),
}

/* The dot pulses while the ad is live. */
export const Live: Story = {
  name: "Running",
  args: { status: "live" },
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelector("[data-slot=status-dot]"),
    ).toHaveClass("animate-pulse")
  },
}

export const Paused: Story = {
  name: "Paused",
  args: { status: "paused" },
  play: checkWord("Paused"),
}

/* The alert, not the X: the X looks like the close button. */
export const Failed: Story = {
  name: "Failed",
  args: { status: "failed" },
  play: async (context) => {
    await checkWord("Failed")(context)
    await expect(markOf(context.canvasElement)).toHaveClass(
      "tabler-icon-alert-triangle",
    )
  },
}

export const NeedsYou: Story = {
  name: "Needs you",
  args: { status: "needs-you" },
  play: checkWord("Needs you"),
}

const LONG = "Scheduled · Fri, Dec 11, 18:00, when your audience is most active"

/* Cuts at 240px and the `title` keeps the full text. */
export const Truncated: Story = {
  name: "Long text cuts at 240px",
  args: { status: "scheduled", children: LONG },
  play: async ({ canvasElement }) => {
    const label = canvasElement.querySelector<HTMLElement>(
      "[data-slot=status-label]",
    )
    await expect(label?.getBoundingClientRect().width).toBe(240)
    await expect(label).toHaveAttribute("title", LONG)
  },
}

/* Text built in pieces, such as `Scheduled · {day}, {time}`, also keeps the full text in the `title`. */
export const TruncatedParts: Story = {
  name: "Text in pieces keeps the title",
  render: () => (
    <StatusLabel status="scheduled">
      Scheduled · {formatDayTime(SCHEDULED_AT)},{" "}
      {"when your audience is most active"}
    </StatusLabel>
  ),
  play: async ({ canvasElement }) => {
    const label = canvasElement.querySelector("[data-slot=status-label]")
    await expect(label).toHaveAttribute("title", LONG)
  },
}

/* With tone and mark set by hand, for states outside the list. */
export const CustomTone: Story = {
  name: "Tone set by hand",
  render: () => (
    <div className="flex flex-wrap gap-2">
      <StatusLabel tone="danger" mark="dot">
        Access expired
      </StatusLabel>
      <StatusLabel tone="info" mark={null}>
        Checking Meta Ads
      </StatusLabel>
      <StatusLabel tone="success" mark="dot">
        Connected
      </StatusLabel>
    </div>
  ),
}

const warnings = [
  { status: "needs-you", text: "Needs you" },
  { status: "pending-approval", text: "Waiting for approval" },
] as const

/* Amber also passes 4.5:1 on the raised card, the background above the composer. */
export const OnRaised: Story = {
  name: "Amber on the raised card",
  render: () => (
    <div className="flex flex-wrap gap-2 rounded-xl bg-surface-raised p-3 ring-1 ring-border">
      {warnings.map((item) => (
        <StatusLabel key={item.status} status={item.status} />
      ))}
      <StatusLabel tone="warning" mark={null}>
        Interrupts
      </StatusLabel>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const labels = canvasElement.querySelectorAll("[data-slot=status-label]")
    await expect(labels).toHaveLength(warnings.length + 1)
    for (const label of labels)
      await expect(label).toHaveAttribute("data-tone", "warning")
  },
}

const DAY = (iso: string) => formatDay(`${iso}T12:00:00-03:00`)

const posts: {
  title: string
  meta: string
  status: PublishStatus
  label?: string
}[] = [
  {
    title: "Holiday Kit carousel",
    meta: `Instagram · 5 images · ${DAY("2026-12-10")}`,
    status: "needs-you",
  },
  {
    title: "Gift in 3 steps carousel",
    meta: `Instagram · 4 images · ${DAY("2026-12-14")}`,
    status: "pending-approval",
  },
  {
    title: "Holiday Kit Reels, 15 s",
    meta: `Instagram · ${DAY("2026-12-11")}`,
    status: "scheduled",
    label: "Scheduled · Fri 18:00",
  },
  {
    title: "Holiday Kit ad, warm audience",
    meta: `Meta Ads · ${formatCurrency(800)} a day · ${formatPercent(2.4)} CTR`,
    status: "live",
  },
  {
    title: "Behind the scenes of the packaging",
    meta: `Instagram · ${DAY("2026-12-09")} · ${formatCompact(48_200)} reach`,
    status: "published",
  },
  {
    title: "Countdown Story",
    meta: `Instagram · ${DAY("2026-12-12")}`,
    status: "draft",
  },
  {
    title: "Black Friday ad",
    meta: `Meta Ads · ${formatCurrency(1234.56)} spent`,
    status: "paused",
  },
  {
    title: "Testimonial Story",
    meta: "Instagram · the image is over 30 MB",
    status: "failed",
  },
  {
    title: "Replies to 32 comments",
    meta: "Instagram · waiting for the connection to come back",
    status: "queued",
  },
]

export const InList: Story = {
  name: "In use in a list",
  render: () => (
    <ul className="grid w-[min(792px,calc(100vw-2rem))] rounded-xl p-2 ring-1 ring-border">
      {posts.map((post) => (
        <li
          key={post.title}
          className="flex min-h-14 items-center gap-3 rounded-lg p-2 not-first:shadow-[0_-1px_0_var(--border-subtle)] hover:bg-accent"
        >
          <div className="size-10 shrink-0 rounded-lg bg-surface-recessed" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{post.title}</p>
            <p className="truncate text-xs text-muted-foreground">
              {post.meta}
            </p>
          </div>
          <StatusLabel status={post.status}>{post.label}</StatusLabel>
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelectorAll("[data-slot=status-label]"),
    ).toHaveLength(posts.length)
  },
}
