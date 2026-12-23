"use client"

import { IconUserShare } from "@tabler/icons-react"
import * as React from "react"

import { useKitText } from "@/components/ui/kit-text"

import { useAnnouncer } from "./announcer"
import {
  type BudgetEffect,
  type BudgetLimit,
  BudgetNotes,
  type BudgetOverLimit,
  StaleNote,
} from "./budget-proposal.notes"
import {
  type BudgetLine,
  BudgetTable,
  type BudgetValues,
  budgetTotals,
  money,
  proposedOf,
} from "./budget-proposal.table"
import { formatCount } from "./chat-format"
import { useControllableState } from "./chat-hooks"
// jscpd:ignore-start -- the request banners import the same parts of request-frame, like ActionApproval
import type { RequestBannerProps } from "./request-banner"
import {
  RequestActions,
  RequestButton,
  RequestCard,
  type RequestConfirmation,
  RequestDescription,
  RequestFrame,
  RequestTitle,
  useConfirmedAction,
} from "./request-frame"
import { requestFrameText } from "./request-frame.text"
import {
  type RequestWaitingProps,
  reminderAnnouncement,
  useStepFocus,
  WaitingActions,
  waitingHead,
} from "./request-frame.waiting"
import {
  ScheduleAction,
  type SchedulePickerProps,
  type ScheduleValue,
} from "./schedule-post"

// jscpd:ignore-end

type BudgetStatus =
  | "proposed"
  | "applying"
  | "waiting"
  | "applied"
  | "partial"
  | "declined"

type BudgetProposalProps = Pick<
  RequestBannerProps,
  "open" | "defaultOpen" | "onOpenChange" | "className" | "announce"
> &
  RequestWaitingProps & {
    /** The subject of the collapsed banner: "Move $400/day to Cart remarketing". */
    summary: string
    title: React.ReactNode
    /** The reason, in one or two lines, with the data source. */
    reason?: React.ReactNode
    lines: BudgetLine[]
    /** Only the amounts the person adjusted (`id` → dollars a day); the rest follows the row's `proposed`. */
    value?: BudgetValues
    defaultValue?: BudgetValues
    onValueChange?: (value: BudgetValues) => void
    adjusting?: boolean
    defaultAdjusting?: boolean
    onAdjustingChange?: (adjusting: boolean) => void
    /** After "Daily total", such as "+$5,600 until Dec 24". */
    totalNote?: React.ReactNode
    effect?: BudgetEffect
    limit?: BudgetLimit
    overLimit?: BudgetOverLimit
    /** The amounts changed since the proposal: "Ana changed Remarketing at 14:28." */
    stale?: React.ReactNode
    onRefresh?: () => void
    status?: BudgetStatus
    /** Gets the amount of each row, adjusted or proposed. */
    onApprove?: (value: BudgetValues) => void
    onDecline?: () => void
    /** With it, "Schedule for…" shows up. */
    onSchedule?: (value?: ScheduleValue) => void
    /** The day and time picker: "Schedule for…" opens a popover and `onSchedule` gets the time. */
    schedulePicker?: Omit<SchedulePickerProps, "onSchedule">
    onRequestApproval?: () => void
    onUndo?: () => void
    onRetry?: () => void
    /** What didn't go in, in the error box (partly applied). */
    error?: React.ReactNode
    /** Asks for a second yes above an amount: "This will change 3 campaigns in Meta Ads." */
    confirmation?: RequestConfirmation
    /** What stays in the conversation once applied or declined: the receipt with undo, the record. */
    resolution?: React.ReactNode
    announcement?: string
  }

const changedLines = (lines: BudgetLine[], values: BudgetValues) =>
  lines.filter((line) => proposedOf(line, values) !== line.current)

const allValues = (lines: BudgetLine[], values: BudgetValues) =>
  Object.fromEntries(lines.map((line) => [line.id, proposedOf(line, values)]))

type ActionsProps = BudgetProposalProps & {
  values: BudgetValues
  adjusting: boolean
  onToggleAdjust: () => void
  adjustRef: React.Ref<HTMLButtonElement>
  primaryRef: React.Ref<HTMLButtonElement>
  stepRef: React.Ref<HTMLDivElement>
}

function primaryAction(props: ActionsProps, approve: () => void) {
  if (props.status === "partial")
    return { label: "Try again", onClick: props.onRetry, disabled: false }
  const count = changedLines(props.lines, props.values).length
  if (count === 0) return { label: "Nothing to apply", disabled: true }
  if (props.overLimit) {
    const first = props.overLimit.approver.trim().split(/\s+/)[0]
    return {
      label: `Ask ${first} for approval`,
      icon: IconUserShare,
      onClick: props.onRequestApproval,
      title: props.stale
        ? "Update the proposal before you ask for approval"
        : undefined,
      disabled: Boolean(props.stale),
    }
  }
  return {
    label: `Approve and apply ${formatCount(count, "change", "changes")}`,
    onClick: approve,
    title: props.stale ? "Update the proposal before you approve" : undefined,
    disabled: Boolean(props.stale),
  }
}

/* When partly applied, the buttons change text in place: focus stays on the yes, which becomes Try again. */
function BudgetActions(props: ActionsProps) {
  const applying = props.status === "applying"
  const partial = props.status === "partial"
  const [approve, dialog] = useConfirmedAction(props.confirmation, () =>
    props.onApprove?.(allValues(props.lines, props.values)),
  )
  const { disabled, label, ...primary } = primaryAction(props, approve)
  const fresh = !props.stale && !partial
  if (props.status === "waiting")
    return (
      <WaitingActions
        ref={props.stepRef}
        reminded={props.reminded}
        onRemind={props.onRemind}
        onCancelRequest={props.onCancelRequest}
      />
    )
  return (
    <RequestActions
      ref={props.stepRef}
      start={
        <RequestButton
          look="ghost"
          disabled={applying}
          onClick={partial ? props.onUndo : props.onDecline}
        >
          {partial ? "Undo what went in" : "Decline"}
        </RequestButton>
      }
    >
      {fresh && (
        <RequestButton
          ref={props.adjustRef}
          disabled={applying}
          onClick={props.onToggleAdjust}
        >
          {props.adjusting ? "Finish adjusting" : "Adjust"}
        </RequestButton>
      )}
      {props.onSchedule && !props.adjusting && fresh && (
        <ScheduleAction
          label="Schedule for…"
          picker={props.schedulePicker}
          onSchedule={props.onSchedule}
          disabled={applying}
        />
      )}
      <RequestButton
        ref={props.primaryRef}
        look="primary"
        disabled={applying || disabled}
        busy={applying}
        {...primary}
      >
        {label}
      </RequestButton>
      {dialog}
    </RequestActions>
  )
}

/* Update goes away with the note: focus moves to the yes, which turns on with the new amounts. */
function useRefreshFocus() {
  const primaryRef = React.useRef<HTMLButtonElement>(null)
  const staleRef = React.useCallback((node: HTMLDivElement | null) => {
    if (!node) return
    return () => {
      if (node.contains(document.activeElement))
        queueMicrotask(() => primaryRef.current?.focus())
    }
  }, [])
  return { primaryRef, staleRef }
}

const proposalLabel = "Budget proposal"

type WaitingWords = typeof requestFrameText.defaults

function bannerHead(props: BudgetProposalProps, words: WaitingWords) {
  const { status, stale, summary, waitingFor } = props
  if (status === "partial")
    return { label: proposalLabel, summary: "partly applied" }
  if (status === "waiting")
    return { ...waitingHead(waitingFor, words), summary }
  if (stale) return { label: proposalLabel, summary: "outdated" }
  return { label: proposalLabel, summary }
}

function frameProps(props: BudgetProposalProps, words: WaitingWords) {
  const { status = "proposed" } = props
  return {
    slot: "budget-proposal",
    status,
    resolved: status === "applied" || status === "declined",
    resolution: props.resolution,
    announcement:
      props.announcement ||
      reminderAnnouncement(props.waitingFor, props.reminded, words),
    ...bannerHead(props, words),
    error:
      status === "partial"
        ? props.error || "Some changes did not go in."
        : undefined,
    errorPoliteness: "assertive" as const,
    busy: status === "applying",
    open: props.open,
    defaultOpen: props.defaultOpen,
    onOpenChange: props.onOpenChange,
    announce: props.announce,
    className: props.className,
  }
}

/* Move budget between campaigns: before, after, total and impact. Approving always says how many changes. */
function BudgetProposal(props: BudgetProposalProps) {
  const { lines, status = "proposed" } = props
  const waitingWords = useKitText(requestFrameText)
  const [values, setValues] = useControllableState({
    value: props.value,
    defaultValue: props.defaultValue ?? {},
    onChange: props.onValueChange,
  })
  const [adjusting, setAdjusting] = useControllableState({
    value: props.adjusting,
    defaultValue: props.defaultAdjusting ?? false,
    onChange: props.onAdjustingChange,
  })
  const { announce, region } = useAnnouncer("request-live")
  const adjustRef = React.useRef<HTMLButtonElement>(null)
  const { primaryRef, staleRef } = useRefreshFocus()
  const stepRef = useStepFocus()
  const changed = changedLines(lines, values)
  const applied = changed.filter((line) => line.result === "applied")
  const partial = status === "partial"

  const setAmount = (id: string, amount: number) =>
    setValues({ ...values, [id]: amount })
  const commit = (id: string, amount: number) => {
    const next = { ...values, [id]: amount }
    setValues(next)
    announce(`Daily total: ${money(budgetTotals(lines, next).proposed)}`)
  }
  const stopAdjusting = () => {
    setAdjusting(false)
    adjustRef.current?.focus()
    announce("Adjustment done.")
  }

  return (
    <RequestFrame {...frameProps(props, waitingWords)}>
      {props.stale ? (
        <StaleNote ref={staleRef} onRefresh={props.onRefresh}>
          {props.stale}
        </StaleNote>
      ) : null}
      <RequestTitle>
        {partial
          ? `Partly applied: ${applied.length} of ${formatCount(changed.length, "change", "changes")}`
          : props.title}
      </RequestTitle>
      {props.reason && !partial && (
        <RequestDescription>{props.reason}</RequestDescription>
      )}
      <RequestCard>
        <BudgetTable
          lines={lines}
          values={values}
          mode={partial ? "result" : "diff"}
          adjusting={adjusting && status === "proposed"}
          applying={status === "applying"}
          stale={Boolean(props.stale)}
          totalNote={props.totalNote}
          onAmount={setAmount}
          onCommit={commit}
          onEscape={stopAdjusting}
        />
      </RequestCard>
      <BudgetNotes
        lines={lines}
        values={values}
        partial={partial}
        adjusting={adjusting}
        effect={props.effect}
        limit={props.limit}
        overLimit={props.overLimit}
      />
      <BudgetActions
        {...props}
        values={values}
        adjusting={adjusting}
        onToggleAdjust={() =>
          adjusting ? stopAdjusting() : setAdjusting(true)
        }
        adjustRef={adjustRef}
        primaryRef={primaryRef}
        stepRef={stepRef}
      />
      {region}
    </RequestFrame>
  )
}

export type {
  BudgetLimit,
  BudgetLine,
  BudgetOverLimit,
  BudgetProposalProps,
  BudgetStatus,
  BudgetValues,
}
export { BudgetProposal }
