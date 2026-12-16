import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconArrowBackUp,
  IconCircleCheck,
  IconLock,
  IconTrendingDown,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import {
  BudgetProposal,
  type BudgetProposalProps,
  type BudgetStatus,
} from "./budget-proposal"
import { WorkRow } from "./work-row"

const lines = [
  {
    id: "remarketing",
    name: "Cart remarketing",
    current: 300,
    proposed: 700,
  },
  { id: "reach", name: "Broad reach", current: 600, proposed: 200 },
  { id: "repurchase", name: "Repeat buyers", current: 300, proposed: 300 },
]

/* The receipt with undo lives in another component: here, a placeholder with the same role. */
function ReceiptPlaceholder({ onUndo }: { onUndo?: () => void }) {
  return (
    <div className="grid gap-1.5 rounded-xl border border-border bg-card px-3 py-2.5 text-sm">
      <p className="flex items-center gap-2">
        <IconCircleCheck
          aria-hidden="true"
          stroke={1.75}
          className="size-3.5 text-status-success-text"
        />
        Budget changed in Meta Ads
        <span className="text-faint-foreground">· 14:34</span>
      </p>
      <p className="text-[13px] leading-[18px] text-muted-foreground">
        Cart remarketing $300 → $700 · Broad reach $600 → $200
      </p>
      <button
        type="button"
        onClick={onUndo}
        className="inline-flex h-7 w-fit items-center gap-1.5 rounded-md bg-control px-2 text-[13px] shadow-control outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
      >
        <IconArrowBackUp
          aria-hidden="true"
          stroke={1.75}
          className="size-3.5"
        />
        Undo <span className="text-muted-foreground">(9 min)</span>
      </button>
    </div>
  )
}

const declinedRecord = (
  <>
    <WorkRow
      icon={IconLock}
      verb="Declined: move $400/day to Cart remarketing"
    />
    <p className="mr-2 mb-1 ml-[30px] border-l-2 border-border pl-2.5 text-[13px] leading-[18px] text-muted-foreground">
      Nothing changed in Meta Ads. Paid media keeps $300 and $600.
    </p>
  </>
)

const meta = {
  title: "AI Chat/Requests/Budget proposal",
  component: BudgetProposal,
  tags: ["autodocs"],
  args: {
    summary: "Move $400/day to Cart remarketing",
    title: "Move $400/day from Broad reach to Cart remarketing",
    reason:
      "In the last 7 days, remarketing had a CPA of $18.40, against $52.10 for broad reach. Meta Ads data from today, 14:20.",
    lines,
    effect: {
      label: "Expected effect: average CPA −8% (estimate)",
      icon: IconTrendingDown,
    },
    limit: { monthly: 40000, usedPercent: 78 },
    onApprove: fn(),
    onDecline: fn(),
    onSchedule: fn(),
    onValueChange: fn(),
    onAdjustingChange: fn(),
    onRequestApproval: fn(),
    onRefresh: fn(),
    onUndo: fn(),
    onRetry: fn(),
    onRemind: fn(),
    onCancelRequest: fn(),
  },
  argTypes: {
    status: {
      control: "select",
      options: [
        "proposed",
        "applying",
        "waiting",
        "applied",
        "partial",
        "declined",
      ],
    },
  },
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))] p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BudgetProposal>

export default meta
type Story = StoryObj<typeof meta>

/* The screenshot comes after the play: it waits for the layer to finish entering. */
const settle = (node: HTMLElement) =>
  waitFor(() => {
    expect(node).not.toHaveAttribute("data-starting-style")
    expect(node.getAnimations()).toHaveLength(0)
  })

const blurActive = () =>
  document.activeElement instanceof HTMLElement && document.activeElement.blur()

const tableOf = (canvasElement: HTMLElement, caption: RegExp | string) =>
  within(canvasElement).getByRole("table", { name: caption })

export const Proposal: Story = {
  name: "Proposal",
  play: async ({ canvas, canvasElement, args }) => {
    const table = tableOf(
      canvasElement,
      "Daily budget per campaign: current, proposed and change",
    )
    const rows = within(table).getAllByRole("row")
    await expect(rows[1]).toHaveTextContent(
      /Cart remarketing\$300\$700\+\$400, goes up 400 dollars a day/,
    )
    await expect(rows[2]).toHaveTextContent(/goes down 400 dollars a day/)
    await expect(rows[3]).toHaveTextContent("no change")
    await expect(rows[4]).toHaveTextContent(/Daily total\$1,200\$1,200same/)
    await expect(
      canvas.getByText("Within the monthly limit of $40,000 (78% used)"),
    ).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Approve and apply 2 changes" }),
    )
    await expect(args.onApprove).toHaveBeenCalledWith({
      remarketing: 700,
      reach: 200,
      repurchase: 300,
    })
    await userEvent.click(canvas.getByRole("button", { name: "Schedule for…" }))
    await expect(args.onSchedule).toHaveBeenCalledOnce()
  },
}

export const Adjusting: Story = {
  name: "Adjusting amounts",
  args: {
    defaultAdjusting: true,
    defaultValue: { remarketing: 650, reach: 200, repurchase: 300 },
  },
  play: async ({ canvas, canvasElement, args }) => {
    const table = tableOf(canvasElement, /current, proposed and change/)
    const footer = within(table).getAllByRole("row").at(-1) as HTMLElement
    await expect(footer).toHaveTextContent(
      /\$1,150.*goes down 50 dollars a day/,
    )
    await expect(
      canvas.getByRole("button", { name: "Finish adjusting" }),
    ).not.toHaveAttribute("aria-pressed")

    const remarketing = canvas.getByRole("textbox", {
      name: "Proposed for Cart remarketing, in dollars a day",
    })
    await userEvent.clear(remarketing)
    await userEvent.type(remarketing, "700.4")
    await expect(footer).toHaveTextContent(/same|goes up/)
    await userEvent.keyboard("{Enter}")
    await expect(remarketing).toHaveValue("700")
    await expect(footer).toHaveTextContent(/Daily total\$1,200\$1,200same/)
    const reach = canvas.getByRole("textbox", {
      name: "Proposed for Broad reach, in dollars a day",
    })
    await expect(reach).toHaveFocus()
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      remarketing: 700,
      reach: 200,
      repurchase: 300,
    })
    const live = canvasElement.querySelectorAll("[data-slot=request-live]")
    await expect(live[0]).toHaveTextContent("Daily total: $1,200")
    const said = live[0].firstElementChild
    await userEvent.keyboard("{Enter}")
    await expect(live[0]).toHaveTextContent("Daily total: $1,200")
    await expect(live[0].firstElementChild).not.toBe(said)

    await userEvent.keyboard("{Escape}")
    const toggle = canvas.getByRole("button", { name: "Adjust" })
    await expect(toggle).toHaveFocus()
    await expect(live[0]).toHaveTextContent("Adjustment done.")
    await expect(
      canvas.getByRole("region", { name: "Budget proposal" }),
    ).toHaveAttribute("data-open")

    await userEvent.keyboard("{Enter}")
    await expect(args.onAdjustingChange).toHaveBeenLastCalledWith(true)
    const again = canvas.getByRole("textbox", { name: /remarketing/i })
    await userEvent.clear(again)
    await userEvent.type(again, "650.4")
    await userEvent.tab()
    await expect(again).toHaveValue("650")
    await expect(footer).toHaveTextContent(/\$1,150/)
    blurActive()
  },
}

export const Applying: Story = {
  name: "Applying",
  args: { status: "applying" },
  play: async ({ canvas, canvasElement, args }) => {
    await expect(
      canvas.getByRole("region", { name: "Budget proposal" }),
    ).toHaveAttribute("aria-busy", "true")
    const table = tableOf(canvasElement, /current, proposed and change/)
    const spinners = Array.from(
      table.querySelectorAll<HTMLElement>("tbody [data-slot=spinner]"),
    )
    await expect(
      spinners.filter((node) => node.checkVisibility()),
    ).toHaveLength(2)
    for (const name of ["Decline", "Adjust", "Schedule for…"])
      await expect(canvas.getByRole("button", { name })).toHaveAttribute(
        "aria-disabled",
        "true",
      )
    const apply = canvas.getByRole("button", {
      name: "Approve and apply 2 changes",
    })
    await expect(apply).toHaveAttribute("data-busy")
    apply.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onApprove).not.toHaveBeenCalled()
  },
}

/* The real conversation: the app switches the status when Meta Ads responds. */
function Flow(args: BudgetProposalProps) {
  const [status, setStatus] = React.useState<BudgetStatus>("proposed")
  const announcements: Partial<Record<BudgetStatus, string>> = {
    applied: "Budget changed in Meta Ads. You can undo it for 10 minutes.",
    declined: "Proposal declined. Nothing changed in Meta Ads.",
  }
  return (
    <BudgetProposal
      {...args}
      status={status}
      announcement={announcements[status]}
      resolution={
        status === "applied" ? (
          <ReceiptPlaceholder onUndo={args.onUndo} />
        ) : (
          declinedRecord
        )
      }
      onApprove={(value) => {
        args.onApprove?.(value)
        setStatus("applying")
        window.setTimeout(() => setStatus("applied"), 300)
      }}
      onDecline={() => {
        args.onDecline?.()
        setStatus("declined")
      }}
    />
  )
}

export const Applied: Story = {
  name: "Applied, with undo",
  render: (args) => <Flow {...args} />,
  play: async ({ canvas, canvasElement, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Approve and apply 2 changes" }),
    )
    const receipt = await waitFor(() => {
      const node = canvasElement.querySelector<HTMLElement>(
        "[data-status=applied]",
      )
      if (!node) throw new Error("still applying")
      return node
    })
    await expect(receipt).toHaveFocus()
    await expect(
      canvasElement.querySelector("[data-slot=request-live]"),
    ).toHaveTextContent("You can undo it for 10 minutes.")
    await userEvent.click(canvas.getByRole("button", { name: /Undo/ }))
    await expect(args.onUndo).toHaveBeenCalledOnce()
  },
}

export const Partial: Story = {
  name: "Partly applied",
  args: {
    status: "partial",
    lines: [
      { ...lines[0], result: "applied" },
      {
        ...lines[1],
        result: "failed",
        reason: "Meta Ads rejected it: the campaign is under review.",
      },
      lines[2],
    ],
    error: "The cut to Broad reach didn't go in. The rest was applied.",
  },
  play: async ({ canvas, canvasElement, args }) => {
    const table = tableOf(canvasElement, "Result per campaign")
    await expect(
      within(table)
        .getAllByRole("columnheader")
        .map((head) => head.textContent),
    ).toEqual(["Campaign", "Before", "Now", "Result"])
    const rows = within(table).getAllByRole("row")
    await expect(rows).toHaveLength(4)
    await expect(rows[2]).toHaveTextContent(
      /Broad reachMeta Ads rejected it: the campaign is under review\.\$600\$600not applied/,
    )
    await expect(
      table.querySelector("tfoot [data-dir=up]:not(.hidden *)"),
    ).toHaveClass("text-status-warning-text")
    await expect(
      canvas.getByText("Partly applied: 1 of 2 changes"),
    ).toBeVisible()
    await expect(
      canvas.getByText(
        "Until the cut goes in, the total stays $400 above the plan.",
      ),
    ).toBeVisible()
    const banner = canvas.getByRole("region", { name: "Budget proposal" })
    await expect(
      banner.querySelector("[data-slot=request-banner-error]"),
    ).toHaveAttribute("aria-live", "assertive")
    await expect(
      within(banner).getAllByRole("button", { expanded: true })[0],
    ).toHaveAccessibleDescription(/The cut to Broad reach didn't go in/)
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }))
    await expect(args.onRetry).toHaveBeenCalledOnce()
    await userEvent.click(
      canvas.getByRole("button", { name: "Undo what went in" }),
    )
    await expect(args.onUndo).toHaveBeenCalledOnce()
  },
}

/* Applying in part turns the yes into Try again on the same button: focus doesn't fall to the page. */
export const PartialKeepsFocus: Story = {
  name: "Partly applied, with focus on the button",
  render: function Render(args) {
    const [status, setStatus] = React.useState<BudgetStatus>("proposed")
    return (
      <BudgetProposal
        {...args}
        status={status}
        lines={
          status === "partial"
            ? [
                { ...lines[0], result: "applied" },
                { ...lines[1], result: "failed" },
                lines[2],
              ]
            : lines
        }
        onApprove={() => {
          setStatus("applying")
          window.setTimeout(() => setStatus("partial"), 200)
        }}
      />
    )
  },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Approve and apply 2 changes" }),
    )
    const retry = await canvas.findByRole("button", { name: "Try again" })
    await waitFor(() => expect(retry).toHaveFocus())
    blurActive()
  },
}

export const Declined: Story = {
  name: "Declined",
  render: (args) => <Flow {...args} />,
  play: async ({ canvas, canvasElement, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Decline" }))
    await expect(args.onDecline).toHaveBeenCalledOnce()
    const record = canvasElement.querySelector("[data-status=declined]")
    await expect(record).toHaveFocus()
    await expect(
      canvas.getByText(/Nothing changed in Meta Ads\. Paid media keeps/),
    ).toBeVisible()
    await expect(
      canvasElement.querySelector("[data-slot=request-live]"),
    ).toHaveTextContent("Proposal declined. Nothing changed in Meta Ads.")
  },
}

export const Stale: Story = {
  name: "Outdated",
  args: {
    lines: [{ ...lines[0], current: 350, previous: 300 }, lines[1]],
    reason: undefined,
    effect: undefined,
    limit: undefined,
    stale: "Ana changed Remarketing at 14:28.",
  },
  play: async ({ canvas, canvasElement, args }) => {
    const table = tableOf(canvasElement, /with outdated amounts/)
    await expect(within(table).getAllByRole("row")).toHaveLength(3)
    await expect(within(table).getAllByRole("row")[1]).toHaveTextContent(
      /\$350, was \$300\$700\+\$350/,
    )
    const apply = canvas.getByRole("button", {
      name: "Approve and apply 2 changes",
    })
    await expect(apply).toHaveAttribute("aria-disabled", "true")
    await expect(apply).toHaveAttribute(
      "title",
      "Update the proposal before you approve",
    )
    apply.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onApprove).not.toHaveBeenCalled()
    await expect(
      canvas.queryByRole("button", { name: "Adjust" }),
    ).not.toBeInTheDocument()
    await userEvent.click(canvas.getByRole("button", { name: "Refresh" }))
    await expect(args.onRefresh).toHaveBeenCalledOnce()
  },
}

export const OverLimit: Story = {
  name: "Above your limit",
  args: {
    summary: "Increase by $400/day",
    title: "Increase Holiday 2026 by $400/day until Dec 24",
    reason:
      "Both campaigns are selling well and have been limited by budget since Tuesday.",
    lines: [
      { ...lines[0], proposed: 500 },
      { ...lines[1], proposed: 600 },
      { ...lines[2], proposed: 500 },
    ],
    totalNote: "+$5,600 until Dec 24",
    effect: undefined,
    onSchedule: undefined,
    overLimit: {
      approver: "Ana Ribeiro",
      message:
        "This is over your approval limit of up to $300/day more. Above that, Ana Ribeiro approves.",
    },
    limit: { monthly: 40000, usedPercent: 92 },
  },
  play: async ({ canvas, args }) => {
    const limit = canvas.getByText("Monthly limit of $40,000: goes to 92% used")
    await expect(limit.closest("[data-slot=request-note]")).toHaveAttribute(
      "data-tone",
      "warning",
    )
    await userEvent.click(
      canvas.getByRole("button", { name: "Ask Ana for approval" }),
    )
    await expect(args.onRequestApproval).toHaveBeenCalledOnce()
    await expect(args.onApprove).not.toHaveBeenCalled()
  },
}

/* Above the limit, an outdated proposal also blocks the approval request, just as it blocks the yes. */
export const OverLimitStale: Story = {
  name: "Above your limit, outdated",
  args: {
    ...OverLimit.args,
    stale: "Ana changed Remarketing at 14:28.",
  },
  play: async ({ canvas, args }) => {
    const ask = canvas.getByRole("button", { name: "Ask Ana for approval" })
    await expect(ask).toHaveAttribute("aria-disabled", "true")
    await expect(ask).toHaveAttribute(
      "title",
      "Update the proposal before you ask for approval",
    )
    ask.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onRequestApproval).not.toHaveBeenCalled()
    ask.blur()
  },
}

/* With no changes, there is nothing to ask for: the limit doesn't replace "Nothing to apply". */
export const OverLimitNothing: Story = {
  name: "Above your limit, no changes",
  args: {
    ...OverLimit.args,
    lines: lines.map((line) => ({ ...line, proposed: line.current })),
  },
  play: async ({ canvas, args }) => {
    await expect(
      canvas.queryByRole("button", { name: "Ask Ana for approval" }),
    ).toBeNull()
    const nothing = canvas.getByRole("button", { name: "Nothing to apply" })
    await expect(nothing).toHaveAttribute("aria-disabled", "true")
    nothing.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onRequestApproval).not.toHaveBeenCalled()
    nothing.blur()
  },
}

const NOW = "2026-12-10T14:32:00-03:00"

/* Asking for approval then waits for the approver: the header says who and since when, and the request doesn't go out twice. */
export const OverLimitWaiting: Story = {
  name: "Above your limit, waiting for the approver",
  args: OverLimit.args,
  render: function Render(args) {
    const [status, setStatus] = React.useState<BudgetStatus>("proposed")
    const [reminded, setReminded] = React.useState(false)
    return (
      <BudgetProposal
        {...args}
        status={status}
        waitingFor={{ name: "Ana Ribeiro", sentAt: NOW, now: NOW }}
        reminded={reminded}
        onRequestApproval={() => {
          args.onRequestApproval?.()
          setStatus("waiting")
        }}
        onRemind={() => {
          args.onRemind?.()
          setReminded(true)
        }}
        onCancelRequest={() => {
          args.onCancelRequest?.()
          setReminded(false)
          setStatus("proposed")
        }}
      />
    )
  },
  play: async ({ canvas, canvasElement, args }) => {
    canvas.getByRole("button", { name: "Ask Ana for approval" }).focus()
    await userEvent.keyboard("{Enter}")
    const waiting = await canvas.findByRole("button", {
      name: /Waiting for Ana/,
    })
    await expect(waiting).toHaveTextContent("Waiting for Ana · sent now")
    await waitFor(() => expect(waiting).toHaveFocus())
    const banner = canvas.getByRole("region", { name: "Waiting for Ana" })
    await waitFor(() =>
      expect(
        banner.querySelector("[data-slot=request-banner-announcer]"),
      ).toHaveTextContent("Waiting for Ana: Increase by $400/day"),
    )
    await expect(
      canvas.queryByRole("button", { name: "Ask Ana for approval" }),
    ).toBeNull()
    await expect(args.onRequestApproval).toHaveBeenCalledOnce()

    await userEvent.click(canvas.getByRole("button", { name: "Remind" }))
    await expect(args.onRemind).toHaveBeenCalledOnce()
    await expect(
      canvas.getByRole("button", { name: "Reminder sent" }),
    ).toHaveAttribute("aria-disabled", "true")
    const live = [...canvasElement.querySelectorAll("[data-slot=request-live]")]
    await waitFor(() =>
      expect(live.map((region) => region.textContent)).toContain(
        "Reminder sent to Ana.",
      ),
    )

    canvas.getByRole("button", { name: "Cancel request" }).focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onCancelRequest).toHaveBeenCalledOnce()
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Budget proposal" }),
      ).toHaveFocus(),
    )
    await expect(
      canvas.getByRole("button", { name: "Ask Ana for approval" }),
    ).not.toHaveAttribute("aria-disabled")
  },
}

/* Without `waitingFor`, or with an empty name, the header still says it is waiting and the reminder is announced. */
export const WaitingWithoutName: Story = {
  name: "Waiting, without knowing who approves",
  args: { ...OverLimit.args, status: "waiting" },
  render: function Render(args) {
    const [reminded, setReminded] = React.useState(false)
    const [named, setNamed] = React.useState(false)
    return (
      <>
        <BudgetProposal
          {...args}
          waitingFor={named ? { name: "  ", sentAt: NOW, now: NOW } : undefined}
          reminded={reminded}
          onRemind={() => setReminded(true)}
        />
        <button type="button" onClick={() => setNamed(true)}>
          Empty name
        </button>
      </>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const head = canvas.getByRole("button", { name: /Waiting for approval/ })
    await expect(head).not.toHaveTextContent("Budget proposal")
    await userEvent.click(canvas.getByRole("button", { name: "Remind" }))
    const live = [...canvasElement.querySelectorAll("[data-slot=request-live]")]
    await waitFor(() =>
      expect(live.map((region) => region.textContent)).toContain(
        "Reminder sent.",
      ),
    )
    await userEvent.click(canvas.getByRole("button", { name: "Empty name" }))
    await expect(
      canvas.getByRole("button", { name: /Waiting for approval/ }),
    ).toHaveTextContent("Waiting for approval · sent now")
    await expect(live.map((region) => region.textContent)).toContain(
      "Reminder sent.",
    )
  },
}

/* Updating brings the new rows: the table and the yes show the current amounts, not those of the old proposal. */
export const Refreshed: Story = {
  name: "Outdated, after updating",
  args: {
    reason: undefined,
    effect: undefined,
    limit: undefined,
  },
  render: function Render(args) {
    const [fresh, setFresh] = React.useState(false)
    return (
      <BudgetProposal
        {...args}
        lines={
          fresh
            ? [{ ...lines[0], current: 350, proposed: 750 }, lines[1]]
            : [{ ...lines[0], current: 350, previous: 300 }, lines[1]]
        }
        stale={fresh ? undefined : "Ana changed Remarketing at 14:28."}
        onRefresh={() => {
          args.onRefresh?.()
          setFresh(true)
        }}
      />
    )
  },
  play: async ({ canvas, canvasElement, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Refresh" }))
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Approve and apply 2 changes" }),
      ).toHaveFocus(),
    )
    const table = tableOf(canvasElement, /current, proposed and change/)
    await expect(within(table).getAllByRole("row")[1]).toHaveTextContent(
      /Cart remarketing\$350\$750\+\$400/,
    )
    await userEvent.click(
      canvas.getByRole("button", { name: "Approve and apply 2 changes" }),
    )
    await expect(args.onApprove).toHaveBeenCalledWith({
      remarketing: 750,
      reach: 200,
    })
  },
}

/* An empty `stale` (null, false) from the app doesn't make the proposal outdated: the yes stays on. */
export const StaleEmpty: Story = {
  name: "No change since the proposal (empty stale)",
  args: { stale: null, reason: undefined, effect: undefined, limit: undefined },
  play: async ({ canvas, canvasElement, args }) => {
    await expect(
      canvas.queryByText(/The amounts changed since the proposal/),
    ).toBeNull()
    await expect(
      tableOf(canvasElement, /current, proposed and change/),
    ).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Adjust" }))
    await userEvent.click(
      canvas.getByRole("button", { name: "Finish adjusting" }),
    )
    const apply = canvas.getByRole("button", {
      name: "Approve and apply 2 changes",
    })
    await expect(apply).not.toHaveAttribute("aria-disabled")
    await userEvent.click(apply)
    await expect(args.onApprove).toHaveBeenCalledOnce()
  },
}

/* An amount with cents goes to the field with a period: Enter without editing rounds it, it doesn't multiply by 10. */
export const AdjustingCents: Story = {
  name: "Adjusting an amount with cents",
  args: {
    defaultAdjusting: true,
    lines: [
      { ...lines[0], current: 30, proposed: 37.5 },
      { ...lines[1], current: 60, proposed: 52.5 },
    ],
    reason: undefined,
    effect: undefined,
    limit: undefined,
  },
  play: async ({ canvas, args }) => {
    const remarketing = canvas.getByRole("textbox", { name: /remarketing/i })
    await expect(remarketing).toHaveValue("37.5")
    remarketing.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      remarketing: 38,
    })
    const reach = canvas.getByRole("textbox", { name: /reach/i })
    await expect(reach).toHaveFocus()
    await userEvent.type(reach, "0")
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      remarketing: 38,
      reach: 52.5,
    })
    blurActive()
  },
}

/* Above the agreed amount, approving opens a confirmation that repeats the total; only confirming applies. */
export const Confirmation: Story = {
  name: "Confirmation above an amount",
  args: {
    summary: "Increase by $400/day",
    title: "Increase Holiday 2026 by $400/day until Dec 24",
    reason:
      "All three campaigns are selling well and have been limited by budget since Tuesday.",
    lines: [
      { ...lines[0], proposed: 500 },
      { ...lines[1], proposed: 650 },
      { ...lines[2], proposed: 450 },
    ],
    totalNote: "+$5,600 until Dec 24",
    effect: undefined,
    onSchedule: undefined,
    confirmation: {
      title: "Apply 3 changes in Meta Ads?",
      description: "This will change 3 campaigns in Meta Ads. Total +$400/day.",
      confirmLabel: "Apply now",
    },
  },
  play: async ({ canvas, canvasElement, args }) => {
    const approve = canvas.getByRole("button", {
      name: "Approve and apply 3 changes",
    })
    const body = within(canvasElement.ownerDocument.body)
    await userEvent.click(approve)
    await userEvent.click(
      within(await body.findByRole("alertdialog")).getByRole("button", {
        name: "Back",
      }),
    )
    await waitFor(() => expect(body.queryByRole("alertdialog")).toBeNull())
    await expect(args.onApprove).not.toHaveBeenCalled()

    await userEvent.click(approve)
    const dialog = await body.findByRole("alertdialog", {
      name: "Apply 3 changes in Meta Ads?",
    })
    await expect(dialog).toHaveAccessibleDescription(
      "This will change 3 campaigns in Meta Ads. Total +$400/day.",
    )
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Apply now" }),
    )
    await waitFor(() =>
      expect(args.onApprove).toHaveBeenCalledWith({
        remarketing: 500,
        reach: 650,
        repurchase: 450,
      }),
    )
    await waitFor(() => expect(body.queryByRole("alertdialog")).toBeNull())
    await userEvent.click(approve)
    await settle(await body.findByRole("alertdialog"))
  },
}

const noSideScroll = (node: HTMLElement) =>
  expect(node.scrollWidth).toBeLessThanOrEqual(node.clientWidth + 1)

const phone = (node: React.ReactNode) => (
  <div
    className="w-[296px]"
    style={{ "--request-banner-max-height": "32rem" } as React.CSSProperties}
  >
    {node}
  </div>
)

const tableBox = (canvasElement: HTMLElement) =>
  canvasElement.querySelector("[data-slot=budget-table]")
    ?.parentElement as HTMLElement

/* On a phone, the change drops below the amount and nothing scrolls sideways, even with focus in a field. */
export const Phone: Story = {
  name: "On a phone (360px)",
  args: { reason: undefined, effect: undefined, limit: undefined },
  render: (args) => phone(<BudgetProposal {...args} />),
  play: async ({ canvas, canvasElement }) => {
    const box = tableBox(canvasElement)
    await noSideScroll(box)
    await expect(box).not.toHaveAttribute("role")
    await expect(box.querySelector("thead th:last-child")).not.toBeVisible()
    await expect(within(box).getAllByText("+$400")[0]).toBeVisible()

    await userEvent.click(canvas.getByRole("button", { name: "Adjust" }))
    canvas
      .getByRole("textbox", {
        name: "Proposed for Cart remarketing, in dollars a day",
      })
      .focus()
    const banner = canvas.getByRole("region", { name: "Budget proposal" })
    const body = banner.querySelector(
      "[data-slot=request-banner-body]",
    ) as HTMLElement
    for (const node of [box, banner, body]) await noSideScroll(node)
    await expect(banner.scrollLeft).toBe(0)
    await expect(body.scrollLeft).toBe(0)
    blurActive()
  },
}

/* Partly applied, on a phone: the result drops below the current amount. */
export const PhonePartial: Story = {
  name: "On a phone, partly applied",
  args: {
    status: "partial",
    lines: [
      { ...lines[0], result: "applied" },
      {
        ...lines[1],
        result: "failed",
        reason: "Meta Ads rejected it: the campaign is under review.",
      },
      lines[2],
    ],
    error: "The cut to Broad reach didn't go in. The rest was applied.",
  },
  render: (args) => phone(<BudgetProposal {...args} />),
  play: async ({ canvasElement }) => {
    const box = tableBox(canvasElement)
    await noSideScroll(box)
    await expect(within(box).getAllByText("not applied")[0]).toBeVisible()
  },
}

/* Adjusting, between the wide and narrow card (around 416px), the table with its fields fits without scrolling sideways. */
export const AdjustingInBetween: Story = {
  name: "Adjusting at in-between widths",
  args: {
    defaultAdjusting: true,
    reason: undefined,
    effect: undefined,
    limit: undefined,
  },
  render: (args) => (
    <div
      data-frame=""
      style={{ "--request-banner-max-height": "32rem" } as React.CSSProperties}
    >
      <BudgetProposal {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = tableBox(canvasElement)
    const frame = box.closest("[data-frame]") as HTMLElement
    const overflowing: string[] = []
    for (let width = 392; width <= 520; width += 4) {
      frame.style.width = `${width}px`
      await new Promise(requestAnimationFrame)
      if (box.scrollWidth > box.clientWidth + 1)
        overflowing.push(`${box.clientWidth}px: ${box.scrollWidth}px`)
    }
    await expect(overflowing).toEqual([])
    frame.style.width = "464px"
    await new Promise(requestAnimationFrame)
    await noSideScroll(box)
  },
}

/* A request that comes back with the conversation passes `announce={false}` and is not read again. */
export const Restored: Story = {
  name: "Restored with the conversation",
  args: { announce: false },
  play: async ({ canvas }) => {
    const banner = canvas.getByRole("region", { name: "Budget proposal" })
    await new Promise((resolve) => window.setTimeout(resolve, 400))
    await expect(
      banner.querySelector("[data-slot=request-banner-announcer]")?.textContent,
    ).toBe("")
  },
}
