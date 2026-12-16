import type { Meta, StoryObj } from "@storybook/react-vite"
import { cn } from "cn"
import * as React from "react"
import { hydrateRoot, type Root } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import {
  type MetricStat,
  MetricsBlock,
  type MetricsTableProps,
} from "./metrics-block"

const now = "2026-12-11T15:00:00-03:00"

const stats: MetricStat[] = [
  {
    label: "Spend",
    value: 8420.37,
    previous: 7135.9,
    kind: "currency",
    exact: "$8,420.37 in the last 7 days",
    definition: "Spend: how much of the budget the campaign used.",
    trend: [4, 5, 7, 6, 10, 11, 14, 16],
    question: "Why did spend go up 18%?",
  },
  {
    label: "Reach",
    value: 412318,
    previous: 378204,
    kind: "compact",
    better: "up",
    unit: "people",
    exact: "412,318 people",
    definition: "Reach: different people who saw the ad.",
    trend: [6, 7, 6, 9, 8, 11, 10, 12],
    question: "Where did the extra reach come from?",
  },
  {
    label: "CPA",
    value: 23.4,
    previous: 20.89,
    kind: "currency-cents",
    better: "down",
    exact: "$23.40 per purchase",
    definition: "CPA: cost per acquisition.",
    trend: [5, 6, 5, 8, 9, 10, 11, 13],
    question: "Why did CPA go up?",
  },
  {
    label: "ROAS",
    value: 3.1,
    previous: 3.5,
    kind: "number",
    better: "up",
    change: "absolute",
    exact: "$3.10 in revenue for every $1",
    definition: "ROAS: return on ad spend.",
    trend: [15, 14, 15, 12, 11, 9, 8, 6],
    question: "How do we get ROAS back to 3.5?",
  },
]

const table: MetricsTableProps = {
  caption: "Ad sets of the Holiday 2026 campaign, last 7 days",
  columns: [
    { id: "set", label: "Ad set" },
    { id: "spend", label: "Spend", kind: "currency-cents" },
    { id: "purchases", label: "Purchases", kind: "integer" },
    { id: "cpa", label: "CPA", kind: "currency-cents" },
    { id: "roas", label: "ROAS", kind: "number" },
  ],
  rows: [
    {
      id: "interests",
      cells: {
        set: "Interests: skincare",
        spend: 2630.37,
        purchases: 87,
        cpa: 30.23,
        roas: 2.4,
      },
    },
    {
      id: "lookalike",
      cells: {
        set: "Lookalike buyers",
        spend: 3480,
        purchases: 131,
        cpa: 26.56,
        roas: 2.9,
      },
    },
    {
      id: "remarketing",
      cells: {
        set: "Remarketing 30 days",
        spend: 2310,
        purchases: 142,
        cpa: 16.27,
        roas: 4.2,
      },
    },
  ],
  defaultSort: { column: "cpa", direction: "descending" },
}

function Surface({
  width = "w-[728px]",
  children,
}: {
  width?: string
  children: React.ReactNode
}) {
  return <div className={cn("max-w-full", width)}>{children}</div>
}

const meta = {
  title: "AI Chat/Media/Metrics block",
  component: MetricsBlock,
  tags: ["autodocs"],
  args: {
    title: "Holiday 2026 campaign",
    stats,
    now,
    updatedAt: "2026-12-11T13:00:00-03:00",
    link: {
      label: "Open in Meta Ads",
      href: "https://adsmanager.facebook.com/",
    },
    onAsk: fn(),
    onPeriodChange: fn(),
    onRefresh: fn(),
    onRetry: fn(),
  },
  render: (args) => (
    <Surface>
      <MetricsBlock {...args} />
    </Surface>
  ),
} satisfies Meta<typeof MetricsBlock>

export default meta
type Story = StoryObj<typeof meta>

/* Intl may put a fixed space in the amount: the name matches with any space. */
const named = (text: string) =>
  new RegExp(
    `^${text.replace(/[\\$.*+?()|[\]{}^]/g, "\\$&").replace(/ /g, "\\s")}$`,
  )

const cpaLabel = named(
  "CPA $23.40, up 12% compared with the previous 7 days, worse",
)

export const Loading: Story = {
  name: "Loading",
  args: { status: "loading" },
  play: async ({ canvas }) => {
    const group = canvas.getByRole("group", { name: "Loading metrics" })
    await expect(group).toHaveAttribute("aria-busy", "true")
    await expect(within(group).getByText("CPA")).toBeVisible()
    await expect(canvas.queryByRole("button", { name: /^CPA/ })).toBeNull()
    await expect(canvas.getAllByText("updating…")[0]).toBeVisible()
  },
}

export const Ready: Story = {
  name: "Ready",
  play: async ({ canvas, args }) => {
    const cpa = canvas.getByRole("button", { name: cpaLabel })
    await expect(cpa).toHaveTextContent("+12% worse")
    await expect(
      canvas.getByRole("button", {
        name: named(
          "Reach 412K people, up 9% compared with the previous 7 days, better",
        ),
      }),
    ).toBeVisible()
    const roas = canvas.getByRole("button", {
      name: named(
        "ROAS 3.1, down 0.4 compared with the previous 7 days, worse",
      ),
    })
    await expect(roas).toBeVisible()
    await expect(roas).toHaveTextContent("−0.4 worse")
    await expect(
      canvas.getByRole("button", {
        name: named("Spend $8,420, up 18% compared with the previous 7 days"),
      }),
    ).toBeVisible()
    await userEvent.hover(cpa)
    await waitFor(() =>
      expect(
        screen.getByText(/Before: \$20\.89\. CPA: cost per acquisition\./),
      ).toBeVisible(),
    )
    await userEvent.click(cpa)
    await expect(args.onAsk).toHaveBeenCalledWith("Why did CPA go up?")
    await userEvent.unhover(cpa)
    await userEvent.click(
      canvas.getByRole("button", { name: "Period: Last 7 days" }),
    )
    await userEvent.click(
      await screen.findByRole("menuitemradio", { name: "Last 30 days" }),
    )
    await expect(args.onPeriodChange).toHaveBeenCalledWith("30d")
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await expect(
      canvas.getByRole("button", {
        name: named(
          "CPA $23.40, up 12% compared with the previous 30 days, worse",
        ),
      }),
    ).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Period: Last 30 days" }),
    )
    await userEvent.click(
      await screen.findByRole("menuitemradio", { name: "Last 7 days" }),
    )
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    const link = canvas.getByRole("link", {
      name: "Open in Meta Ads (opens in a new tab)",
    })
    await expect(link).toHaveAttribute("target", "_blank")
    canvas.getByRole("button", { name: "Period: Last 7 days" }).focus()
    const cell = canvas.getByRole("button", { name: cpaLabel })
    for (let step = 0; step < 8 && document.activeElement !== cell; step++)
      await userEvent.tab()
    await expect(cell).toHaveFocus()
    await waitFor(() =>
      expect(
        screen.getByText(/Before: \$20\.89\. CPA: cost per acquisition\./),
      ).toBeVisible(),
    )
    await userEvent.keyboard("{Escape}")
    cell.blur()
  },
}

export const Partial: Story = {
  name: "Partial data (one platform failed)",
  args: {
    title: "Lumi account · Meta Ads and Google Ads",
    platforms: ["meta", "google"],
    partial:
      "Google Ads didn't come through · the numbers below are only from Meta Ads",
  },
  play: async ({ canvas, args }) => {
    await expect(canvas.getByRole("img", { name: "Google Ads" })).toBeVisible()
    await expect(
      canvas.getByText(/Google Ads didn't come through/),
    ).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }))
    await expect(args.onRetry).toHaveBeenCalledOnce()
    await expect(canvas.getByRole("button", { name: cpaLabel })).toBeVisible()
  },
}

export const Stale: Story = {
  name: "Stale (over 24 h)",
  args: { updatedAt: "2026-12-10T13:00:00-03:00" },
  play: async ({ canvasElement, args }) => {
    const header = within(
      canvasElement.querySelector<HTMLElement>(
        '[data-slot="metrics-block"] > div',
      ) ?? canvasElement,
    )
    const stamp = header.getByText(/updated yesterday, 13:00/)
    await expect(stamp).toHaveAttribute("data-stale", "true")
    await userEvent.click(header.getByRole("button", { name: "Refresh" }))
    await expect(args.onRefresh).toHaveBeenCalledOnce()
  },
}

/* The server HTML hydrates 1 min later: the "updated … ago" only shows on the client, with no mismatch. */
export const Hydrated: Story = {
  name: "Hydrated after the server",
  render: () => <div data-testid="ssr" />,
  play: async ({ canvas }) => {
    const realNow = Date.now
    const start = realNow()
    let shift = 0
    let root: Root | undefined
    Date.now = () => realNow() + shift
    try {
      const tree = (
        <MetricsBlock
          title="Holiday 2026 campaign"
          stats={stats}
          updatedAt={start - 30_000}
        />
      )
      const host = canvas.getByTestId("ssr")
      host.innerHTML = renderToString(tree)
      await expect(host).toHaveTextContent("Holiday 2026 campaign")
      shift = 60_000
      const errors: unknown[] = []
      root = hydrateRoot(host, tree, {
        onRecoverableError: (error) => errors.push(error),
      })
      await waitFor(() => expect(host).toHaveTextContent(/updated 1\smin ago/))
      await expect(errors).toEqual([])
    } finally {
      Date.now = realNow
      root?.unmount()
    }
  },
}

/* With reduced motion, the skeletons and "updating…" stay still. */
export const LoadingReduced: Story = {
  name: "Loading, with reduced motion",
  args: { status: "loading" },
  render: (args) => (
    <div data-motion="reduce">
      <Surface>
        <MetricsBlock {...args} />
      </Surface>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const moving = canvasElement.querySelectorAll(
      "[data-slot=skeleton], [data-slot=shine-text]",
    )
    await expect(moving.length).toBeGreaterThan(8)
    for (const element of moving)
      await expect(getComputedStyle(element).animationName).toBe("none")
  },
}

/* Without a link, the time stays in the header of a wide column and the footer is not an empty strip; when narrow, it moves down. */
export const WithoutLink: Story = {
  name: "No link (the time stays in the header)",
  args: { link: undefined },
  play: async ({ canvas, canvasElement }) => {
    const footer = canvasElement.querySelector(
      "[data-slot=metrics-block-footer]",
    ) as HTMLElement
    await expect(footer.checkVisibility()).toBe(false)
    const stamp = () =>
      canvas
        .getAllByText(/updated 2\sh ago/)
        .filter((element) => element.checkVisibility())
    await expect(stamp()).toHaveLength(1)
    await expect(footer).not.toContainElement(stamp()[0])
    const frame = footer.closest("[data-slot=metrics-block]")
      ?.parentElement as HTMLElement
    frame.style.width = "360px"
    await waitFor(() => expect(footer.checkVisibility()).toBe(true))
    await expect(footer).toContainElement(stamp()[0])
    frame.style.width = ""
    await waitFor(() => expect(footer.checkVisibility()).toBe(false))
  },
}

export const Empty: Story = {
  name: "Empty (no delivery)",
  args: {
    status: "empty",
    emptyMessage:
      "The campaign didn't run in the last 7 days. It has been paused since Mon, Nov 30.",
    emptyAction: { label: "Reactivate campaign", onClick: fn() },
  },
  play: async ({ canvas, args }) => {
    await expect(canvas.getByText(/The campaign didn't run/)).toBeVisible()
    await expect(canvas.queryByRole("button", { name: /^CPA/ })).toBeNull()
    await userEvent.click(
      canvas.getByRole("button", { name: "Reactivate campaign" }),
    )
    await expect(args.emptyAction?.onClick).toHaveBeenCalledOnce()
  },
}

export const SortedTable: Story = {
  name: "Sorted table",
  args: { table },
  play: async ({ canvas }) => {
    const grid = canvas.getByRole("table")
    const firstRow = () => within(grid).getAllByRole("row")[1]
    await expect(
      within(grid).getByRole("columnheader", { name: "CPA" }),
    ).toHaveAttribute("aria-sort", "descending")
    await expect(grid.querySelector("caption")).toHaveTextContent(
      "sorted by CPA, highest to lowest",
    )
    await expect(firstRow()).toHaveTextContent("Interests: skincare")
    await userEvent.click(within(grid).getByRole("button", { name: "Spend" }))
    await expect(
      within(grid).getByRole("columnheader", { name: "Spend" }),
    ).toHaveAttribute("aria-sort", "descending")
    await expect(firstRow()).toHaveTextContent("Lookalike buyers")
    await userEvent.click(within(grid).getByRole("button", { name: "Spend" }))
    await expect(firstRow()).toHaveTextContent("Remarketing 30 days")
    await expect(grid.querySelector("caption")).toHaveTextContent(
      "sorted by Spend, lowest to highest",
    )
    await userEvent.click(within(grid).getByRole("button", { name: "CPA" }))
    await expect(firstRow()).toHaveTextContent("$30.23")
  },
}

/* A text column starts A to Z, and the caption says so; a numeric one, highest to lowest. */
export const SortedByText: Story = {
  name: "Table sorted by text",
  args: { table: { ...table, defaultSort: null } },
  play: async ({ canvas }) => {
    const grid = canvas.getByRole("table")
    const caption = grid.querySelector("caption")
    const firstRow = () => within(grid).getAllByRole("row")[1]
    await userEvent.click(within(grid).getByRole("button", { name: "Ad set" }))
    await expect(
      within(grid).getByRole("columnheader", { name: "Ad set" }),
    ).toHaveAttribute("aria-sort", "ascending")
    await expect(caption).toHaveTextContent("sorted by Ad set, A to Z")
    await expect(firstRow()).toHaveTextContent("Interests: skincare")
    await userEvent.click(within(grid).getByRole("button", { name: "Ad set" }))
    await expect(caption).toHaveTextContent("sorted by Ad set, Z to A")
    await expect(firstRow()).toHaveTextContent("Remarketing 30 days")
    await userEvent.click(
      within(grid).getByRole("button", { name: "Purchases" }),
    )
    await expect(
      within(grid).getByRole("columnheader", { name: "Purchases" }),
    ).toHaveAttribute("aria-sort", "descending")
    await expect(firstRow()).toHaveTextContent("Remarketing 30 days")
  },
}

const partialTable: MetricsTableProps = {
  ...table,
  rows: [
    ...table.rows,
    {
      id: "advantage",
      cells: { set: "Advantage+ test", spend: 120, purchases: 0 },
    },
  ],
}

/* A cell the app did not send becomes a dash, without NaN; when sorted, its row stays last. */
export const MissingCell: Story = {
  name: "Table with a missing cell",
  args: { table: partialTable },
  play: async ({ canvas }) => {
    const grid = canvas.getByRole("table")
    const rows = () => within(grid).getAllByRole("row")
    await expect(grid).not.toHaveTextContent(/NaN|undefined/)
    await expect(rows().at(-1)).toHaveTextContent("Advantage+ test")
    await expect(
      within(rows().at(-1) as HTMLElement).getAllByText("—"),
    ).toHaveLength(2)
    await userEvent.click(within(grid).getByRole("button", { name: "CPA" }))
    await expect(
      within(grid).getByRole("columnheader", { name: "CPA" }),
    ).toHaveAttribute("aria-sort", "ascending")
    await expect(rows()[1]).toHaveTextContent("Remarketing 30 days")
    await expect(rows().at(-1)).toHaveTextContent("Advantage+ test")
  },
}

/* A previous period of zero does not become "+∞%" or "NaN%"; without `question`, the cell only opens the tooltip. */
export const ZeroBase: Story = {
  name: "No baseline (previous period at zero)",
  args: {
    title: "Holiday Reels campaign",
    stats: [
      {
        label: "Purchases",
        value: 12,
        previous: 0,
        better: "up",
        kind: "number",
        question: "Where did the first purchases come from?",
      },
      { label: "Spend", value: 0, previous: 0, kind: "currency" },
      { label: "Reach", value: 18400, previous: 0, kind: "compact" },
    ],
  },
  play: async ({ canvas, canvasElement, args }) => {
    const block = canvasElement.querySelector('[data-slot="metrics-block"]')
    await expect(block?.textContent).not.toMatch(/∞|NaN/)
    const buy = canvas.getByRole("button", {
      name: named(
        "Purchases 12, up from 0 compared with the previous 7 days, better",
      ),
    })
    await expect(buy).toHaveTextContent("was 0 · better")
    await userEvent.click(buy)
    await expect(args.onAsk).toHaveBeenCalledWith(
      "Where did the first purchases come from?",
    )
    const spend = canvas.getByText(
      named("Spend $0, unchanged compared with the previous 7 days"),
    )
    const cell = spend.closest<HTMLElement>('[data-slot="metric-stat"]')
    await expect(cell?.tagName).toBe("DIV")
    await expect(cell).toHaveAttribute("tabindex", "0")
    await expect(canvas.queryByRole("button", { name: /^Spend/ })).toBeNull()
    const group = canvas.getByRole("group", {
      name: named("Spend $0, unchanged compared with the previous 7 days"),
    })
    await expect(group).toBe(cell)
    group.focus()
    await waitFor(() => expect(group).toHaveAccessibleDescription(/^\$0\.00/))
    group.blur()
    await expect(
      canvas.getByText(
        named("Reach 18.4K, up from 0 compared with the previous 7 days"),
      ),
    ).toBeInTheDocument()
  },
}

/* A shrinking loss is an improvement; an absolute difference that rounds to zero has no "%". */
export const NegativeBase: Story = {
  name: "Negative base and minimal change",
  args: {
    title: "Lumi Store",
    stats: [
      {
        label: "Profit",
        value: -50,
        previous: -200,
        kind: "currency",
        better: "up",
      },
      {
        label: "ROAS",
        value: 3.12,
        previous: 3.1,
        kind: "number",
        better: "up",
        change: "absolute",
      },
    ],
  },
  play: async ({ canvas }) => {
    const profit = canvas.getByText(
      named("Profit −$50, up 75% compared with the previous 7 days, better"),
    )
    await expect(profit.closest('[data-slot="metric-stat"]')).toHaveTextContent(
      "+75% better",
    )
    const roas = canvas.getByText(
      named("ROAS 3.1, unchanged compared with the previous 7 days"),
    )
    const delta = roas.closest('[data-slot="metric-stat"]')?.lastElementChild
    await expect(delta).toHaveTextContent(/^0$/)
  },
}

/* At 360px the grid has two columns and the table scrolls: it becomes a region named by the caption and takes Tab. */
export const Phone: Story = {
  name: "On a phone (360px)",
  args: { table },
  render: (args) => (
    <Surface width="w-[360px]">
      <MetricsBlock {...args} />
    </Surface>
  ),
  play: async ({ canvas, canvasElement }) => {
    const stamps = canvas.getAllByText("updated 2 h ago", {
      normalizer: (text) => text.replace(/\s+/g, " ").trim(),
    })
    const visible = stamps.filter((stamp) => stamp.checkVisibility())
    await expect(visible).toHaveLength(1)
    await expect(
      visible[0].closest('[data-slot="metrics-block"] > div:last-child'),
    ).not.toBeNull()
    const cells = canvasElement.querySelectorAll('[data-slot="metric-stat"]')
    await expect(cells[2].getBoundingClientRect().top).toBeGreaterThan(
      cells[0].getBoundingClientRect().bottom - 1,
    )
    const scroller = await canvas.findByRole("region", { name: table.caption })
    await expect(scroller).toHaveAttribute("tabindex", "0")
    await expect(within(scroller).getByRole("table")).toBeVisible()
  },
}

/* Story only: the app updates the numbers when the person asks, as the server would. */
function Refreshing(args: React.ComponentProps<typeof MetricsBlock>) {
  const [refreshing, setRefreshing] = React.useState(false)
  return (
    <Surface>
      <MetricsBlock
        {...args}
        refreshing={refreshing}
        onRefresh={() => setRefreshing(true)}
      />
    </Surface>
  )
}

/* Presses the button with the keyboard and waits for `done`: the button leaves, and focus must stay in the block. */
async function pressKeepsFocus(
  root: HTMLElement,
  name: string,
  done: () => unknown,
) {
  const block = root.querySelector<HTMLElement>('[data-slot="metrics-block"]')
  within(block ?? root)
    .getAllByRole("button", { name })[0]
    .focus()
  await userEvent.keyboard("{Enter}")
  await waitFor(done)
  await expect(block).toHaveFocus()
}

/* "Refresh" leaves while it refreshes: focus stays in the block and does not fall to the body. */
export const RefreshKeepsFocus: Story = {
  name: "Refresh with the keyboard, focus stays in the block",
  args: { updatedAt: "2026-12-10T13:00:00-03:00" },
  render: (args) => <Refreshing {...args} />,
  play: ({ canvasElement }) =>
    pressKeepsFocus(canvasElement, "Refresh", () =>
      expect(within(canvasElement).getAllByText("updating…")[0]).toBeVisible(),
    ),
}

/* Story only: the app fetches again without `refreshing`, and the new time arrives with the status still "ready". */
function Refetching(args: React.ComponentProps<typeof MetricsBlock>) {
  const [updatedAt, setUpdatedAt] = React.useState(args.updatedAt)
  return (
    <Surface>
      <MetricsBlock
        {...args}
        updatedAt={updatedAt}
        onRefresh={() => setUpdatedAt(args.now)}
      />
    </Surface>
  )
}

/* Without `refreshing`, "Refresh" only leaves when the new time arrives: focus still goes to the block. */
export const RefetchKeepsFocus: Story = {
  name: "Refresh without refreshing, focus stays in the block",
  args: { updatedAt: "2026-12-10T13:00:00-03:00" },
  render: (args) => <Refetching {...args} />,
  play: ({ canvasElement }) =>
    pressKeepsFocus(canvasElement, "Refresh", () =>
      expect(
        within(canvasElement).queryByRole("button", { name: "Refresh" }),
      ).toBeNull(),
    ),
}

/* Story only: Google Ads comes through on the second try, and the partial notice leaves after the refresh. */
function Retrying(args: React.ComponentProps<typeof MetricsBlock>) {
  const [step, setStep] = React.useState<"partial" | "retrying" | "complete">(
    "partial",
  )
  React.useEffect(() => {
    if (step !== "retrying") return
    const timer = setTimeout(() => setStep("complete"), 200)
    return () => clearTimeout(timer)
  }, [step])
  return (
    <Surface>
      <MetricsBlock
        {...args}
        partial={step === "complete" ? undefined : args.partial}
        refreshing={step === "retrying"}
        onRetry={() => setStep("retrying")}
      />
    </Surface>
  )
}

/* "Try again" stays on screen during the refresh and leaves after: focus still goes to the block. */
export const RetryKeepsFocus: Story = {
  name: "Try again with the keyboard, focus stays in the block",
  args: {
    platforms: ["meta", "google"],
    partial:
      "Google Ads didn't come through · the numbers below are only from Meta Ads",
  },
  render: (args) => <Retrying {...args} />,
  play: ({ canvasElement }) =>
    pressKeepsFocus(canvasElement, "Try again", () =>
      expect(
        within(canvasElement).queryByText(/didn't come through/),
      ).toBeNull(),
    ),
}
