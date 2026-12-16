import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import {
  formatCompact,
  formatCount,
  formatCurrency,
  formatDateRange,
  formatDay,
} from "./chat-format"
import { ChatTime } from "./chat-time"
import { PlatformQuery, PlatformQueryTable } from "./platform-query"

const surface = "rounded-xl p-3 ring-1 ring-border"

const NOW = "2026-12-10T14:40:00-03:00"

const metricsVerb = {
  running: "Checking metrics on Meta Ads",
  done: "Checked metrics on Meta Ads",
  failed: "Check metrics on Meta Ads",
}

const meta = {
  title: "AI Chat/Work/Platform query",
  component: PlatformQuery,
  tags: ["autodocs"],
  args: {
    platform: "meta",
    verb: metricsVerb,
    object: "Holiday 2026 campaign, last 7 days",
  },
  argTypes: {
    status: {
      control: "select",
      options: ["running", "done", "error", "stopped", "waiting"],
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
} satisfies Meta<typeof PlatformQuery>

export default meta
type Story = StoryObj<typeof meta>

const header = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=work-row-header]")

const titleOf = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=work-row-title]")

const params = [
  { label: "Account", value: "Lumi Cosmetics" },
  {
    label: "Period",
    value: formatDateRange("2026-12-03", "2026-12-09", { now: NOW }),
  },
  { label: "Fields", value: "reach, CPA and spend" },
]

const adSets = [
  ["Women 25 to 44, SP", 48_200, 12.4, 1234.56],
  ["Skincare interest", 31_700, 14.85, 987.3],
  ["Customer lookalike", 22_100, 16.2, 845],
  ["Remarketing 30 days", 9800, 7.35, 412.9],
] as const

const adSetTable = (
  <PlatformQueryTable
    label="Table: ad sets in the Holiday 2026 campaign"
    columns={[
      { key: "set", label: "Ad set" },
      { key: "reach", label: "Reach", align: "end" },
      { key: "cpa", label: "CPA", align: "end" },
      { key: "spend", label: "Spend", align: "end" },
    ]}
    rows={adSets.map(([set, reach, cpa, spend]) => ({
      id: set,
      set,
      reach: formatCompact(reach),
      cpa: formatCurrency(cpa),
      spend: formatCurrency(spend),
    }))}
  />
)

const raw = `{
  "account": "act_2841093",
  "campaign": "Holiday 2026",
  "period": { "start": "2026-12-03", "end": "2026-12-09" },
  "fields": ["reach", "cost_per_action", "spend"],
  "rows": 4
}`

const comments = [
  ["@ana.souza", "Loved the kit! Will it arrive before the 24th?", "09:12"],
  ["@carol.mendes", "Bought it for my mom, she's going to love it", "09:40"],
  ["@julia_f", "Is there a fragrance-free version?", "10:03"],
  ["@bruna.lima", "Is the serum the same as in the November kit?", "10:21"],
  ["@patricia.r", "A bit pricey for the size", "11:05"],
  ["@mari.costa", "Such beautiful packaging!", "11:30"],
  ["@lu.andrade", "Free shipping to Recife?", "12:14"],
  ["@fernanda.s", "Already ordered mine, it came in 2 days", "13:02"],
  ["@rafa.oliveira", "Can I swap the moisturizer for the sunscreen?", "13:47"],
  ["@thais.m", "Best secret Santa gift", "14:10"],
] as const

const updated = (
  <>
    Updated at{" "}
    <ChatTime date="2026-12-10T14:32:00-03:00" className="text-inherit" />
  </>
)

export const Running: Story = {
  name: "Checking (shine)",
  render: function Render(args) {
    const [startedAt] = React.useState(() => Date.now() - 14_000)
    return <PlatformQuery {...args} status="running" startedAt={startedAt} />
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(
      canvasElement.querySelector("[data-slot=shine-text]"),
    ).toHaveAttribute("data-active")
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      "Checking metrics on Meta Ads · Holiday 2026 campaign, last 7 days",
    )
    await expect(canvasElement.querySelector("time")).toHaveTextContent(
      /1[45] s/,
    )
  },
}

/* Faded; opens with the parameters in a key and value list and the result in a sentence. */
export const Done: Story = {
  name: "Checked",
  args: {
    status: "done",
    duration: 3,
    params,
    note: `${formatCount(4, "ad set", "ad sets")}, ${formatCurrency(3479.76)} spent in the period`,
  },
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("button", {
      name: /^Checked metrics on Meta Ads · Holiday 2026 campaign/,
    })
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await expect(header(canvasElement)).toHaveAttribute("data-tone", "finished")
    await userEvent.click(button)
    const account = await waitFor(() => canvas.getByText("Account"))
    await expect(account.tagName).toBe("DT")
    await expect(canvas.getByText("Lumi Cosmetics").tagName).toBe("DD")
    await waitFor(() => expect(canvas.getByText("Dec 3 – 9")).toBeVisible())
    await userEvent.click(button)
    await waitFor(() => expect(canvas.queryByText("Account")).toBeNull())
    button.blur()
  },
}

export const Failed: Story = {
  name: "Failed",
  args: {
    status: "error",
    object: "Holiday 2026 campaign",
    duration: 30,
    reason:
      "Meta Ads didn't respond in 30 s. The numbers in the conversation may be outdated.",
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("failed")).toHaveClass(
      "text-status-danger-text",
    )
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      "Check metrics on Meta Ads · Holiday 2026 campaign: failed",
    )
    const button = canvas.getByRole("button")
    await userEvent.click(button)
    await waitFor(() =>
      expect(canvas.getByText(/didn't respond in 30 s/)).toBeVisible(),
    )
    await userEvent.click(button)
    button.blur()
  },
}

/* The same row fails with the parameters still in the props: the reason takes the place of the card. */
export const FailedWithParams: Story = {
  name: "Failed, with the read parameters",
  args: { ...Failed.args, params },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button")
    await userEvent.click(button)
    await waitFor(() =>
      expect(canvas.getByText(/didn't respond in 30 s/)).toBeVisible(),
    )
    await expect(canvas.queryByText("Account")).toBeNull()
    await userEvent.click(button)
    button.blur()
  },
}

export const Stopped: Story = {
  name: "Interrupted",
  args: {
    platform: "google",
    verb: {
      running: "Checking metrics on Google Ads",
      done: "Checked metrics on Google Ads",
      failed: "Check metrics on Google Ads",
    },
    object: "Holiday Kit search",
    status: "stopped",
    duration: 5,
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(canvas.getByText("interrupted")).toBeVisible()
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      "Check metrics on Google Ads · Holiday Kit search: interrupted",
    )
  },
}

/* Waiting for the person: full strength and a shining verb; the platform icon keeps its color. */
export const Waiting: Story = {
  name: "Waiting for permission",
  args: {
    platform: "tiktok",
    verb: "Waiting for permission to check TikTok",
    object: undefined,
    status: "waiting",
  },
  play: async ({ canvasElement }) => {
    await expect(header(canvasElement)).toHaveAttribute("data-tone", "strong")
    await expect(
      canvasElement.querySelector("[data-slot=shine-text]"),
    ).toHaveAttribute("data-active")
    await expect(
      canvasElement.querySelector("[data-slot=icon-box]"),
    ).toHaveAttribute("data-tone", "inherit")
  },
}

/* Parameters, compact table and "View raw data", which opens the JSON in mono and goes back. */
export const Expanded: Story = {
  name: "Expanded with parameters and result",
  args: {
    status: "done",
    duration: 3,
    defaultOpen: true,
    params,
    result: adSetTable,
    raw,
    note: updated,
    resultLabel: "Meta Ads query result",
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("columnheader", { name: "Reach" }),
    ).toHaveClass("text-right")
    await expect(canvas.getByText("$1,234.56")).toBeVisible()
    const toggle = canvas.getByRole("button", { name: "View raw data" })
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    await userEvent.click(toggle)
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
    await expect(toggle).toHaveTextContent("Hide raw data")
    const json = await waitFor(() => canvas.getByText(/act_2841093/))
    await expect(getComputedStyle(json).fontSize).toBe("12px")
    await userEvent.click(toggle)
    await expect(canvas.queryByText(/act_2841093/)).toBeNull()
    await expect(toggle).toHaveTextContent("View raw data")
    toggle.blur()
  },
}

/* The box stops at 288px with a fade at the bottom, scrolls with the keyboard and signals the cut. */
export const Partial: Story = {
  name: "Partial result",
  args: {
    platform: "instagram",
    verb: {
      running: "Checking comments on Instagram",
      done: "Checked comments on Instagram",
    },
    object: "Holiday Kit carousel",
    status: "done",
    duration: 4,
    defaultOpen: true,
    params: [
      { label: "Account", value: "@lumicosmetics" },
      {
        label: "Post",
        value: `Holiday Kit carousel, ${formatDay("2026-12-03")}`,
      },
      { label: "Fields", value: "profile, comment and time" },
    ],
    result: (
      <PlatformQueryTable
        label="Table: comments on the Holiday Kit carousel"
        columns={[
          { key: "who", label: "Profile" },
          { key: "text", label: "Comment", wrap: true },
          { key: "at", label: "Time", align: "end" },
        ]}
        rows={comments.map(([who, text, at]) => ({ id: who, who, text, at }))}
      />
    ),
    partial: { shown: 10, total: 148 },
    note: (
      <>
        updated at{" "}
        <ChatTime date="2026-12-10T14:32:00-03:00" className="text-inherit" />
      </>
    ),
    onShowAll: fn(),
    resultLabel: "Comments read on Instagram",
  },
  play: async ({ args, canvas, canvasElement }) => {
    const region = await waitFor(() =>
      canvas.getByRole("region", {
        name: "Comments read on Instagram",
      }),
    )
    await expect(region.getBoundingClientRect().height).toBe(288)
    await waitFor(() =>
      expect(
        canvasElement.querySelector(
          "[data-slot=detail-box-fade][data-side=bottom]",
        ),
      ).toHaveAttribute("data-shown"),
    )
    await expect(canvas.getByText(/Showing 10 of 148 rows/)).toBeVisible()
    await userEvent.tab()
    await userEvent.tab()
    await expect(region).toHaveFocus()
    await userEvent.click(canvas.getByRole("button", { name: "View all" }))
    await expect(args.onShowAll).toHaveBeenCalledOnce()
    ;(document.activeElement as HTMLElement).blur()
  },
}

/* Once everything shows, "View all" goes away: the focus stays on the card and doesn't fall back to the page. */
export const ShowAllLeaves: Story = {
  name: "View all goes away and the focus stays on the card",
  render: function Render(args) {
    const [whole, setWhole] = React.useState(false)
    return (
      <PlatformQuery
        {...args}
        defaultOpen
        params={params}
        result={adSetTable}
        partial={whole ? undefined : { shown: 2, total: adSets.length }}
        onShowAll={whole ? undefined : () => setWhole(true)}
      />
    )
  },
  play: async ({ canvas, canvasElement }) => {
    canvas.getByRole("button", { name: "View all" }).focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(canvas.queryByRole("button", { name: "View all" })).toBeNull(),
    )
    await waitFor(() =>
      expect(
        canvasElement.querySelector("[data-slot=chat-card]"),
      ).toHaveFocus(),
    )
    ;(document.activeElement as HTMLElement).blur()
  },
}

/* Columns that arrive later, with the box at the same size, turn on the fade on the right. */
export const GrowingTable: Story = {
  name: "Table that gains columns on mobile",
  parameters: { narrow: true },
  render: function Render() {
    const [wide, setWide] = React.useState(false)
    const columns = [
      { key: "set", label: "Ad set" },
      { key: "reach", label: "Reach", align: "end" as const },
    ]
    const extra = [
      { key: "cpa", label: "Cost per purchase", align: "end" as const },
      { key: "spend", label: "Spend in the period", align: "end" as const },
    ]
    return (
      <>
        <PlatformQueryTable
          label="Table: ad sets in the Holiday 2026 campaign"
          columns={wide ? [...columns, ...extra] : columns}
          rows={adSets.map(([set, reach, cpa, spend]) => ({
            id: set,
            set,
            reach: formatCompact(reach),
            cpa: formatCurrency(cpa),
            spend: formatCurrency(spend),
          }))}
        />
        <button type="button" onClick={() => setWide(true)}>
          More columns
        </button>
      </>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const edge = canvasElement.querySelector(
      "[data-slot=detail-box-fade][data-side=end]",
    )
    await expect(edge).not.toHaveAttribute("data-shown")
    await userEvent.click(canvas.getByRole("button", { name: "More columns" }))
    await waitFor(() => expect(edge).toHaveAttribute("data-shown"))
  },
}

/* At 360px the table scrolls sideways with the fade on the right, and the JSON wraps instead of scrolling. */
export const Mobile: Story = {
  name: "On a phone",
  parameters: { narrow: true },
  args: {
    status: "done",
    duration: 3,
    defaultOpen: true,
    params,
    result: adSetTable,
    raw,
    note: updated,
    resultLabel: "Meta Ads query result",
  },
  play: async ({ canvas }) => {
    const table = await waitFor(() =>
      canvas.getByRole("region", {
        name: "Table: ad sets in the Holiday 2026 campaign",
      }),
    )
    const edge = table.parentElement?.querySelector(
      ":scope > [data-slot=detail-box-fade][data-side=end]",
    )
    await waitFor(() => expect(edge).toHaveAttribute("data-shown"))
    await expect(getComputedStyle(canvas.getByText("Ad set")).paddingLeft).toBe(
      "8px",
    )
    table.scrollLeft = table.scrollWidth
    await waitFor(() => expect(edge).not.toHaveAttribute("data-shown"))
    table.scrollLeft = 0
    const toggle = canvas.getByRole("button", { name: "View raw data" })
    await userEvent.click(toggle)
    const json = await waitFor(() => canvas.getByText(/act_2841093/))
    await expect(json.tagName).toBe("PRE")
    await expect(json.scrollWidth).toBeLessThanOrEqual(json.clientWidth + 1)
    toggle.blur()
  },
}
