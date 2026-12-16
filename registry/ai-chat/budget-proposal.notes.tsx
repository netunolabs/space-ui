"use client"

import {
  type Icon,
  IconAlertTriangle,
  IconChartLine,
  IconRefreshAlert,
  IconShieldCheck,
} from "@tabler/icons-react"
import type * as React from "react"

import { Button } from "@/components/ui/button"

import {
  type BudgetLine,
  type BudgetValues,
  budgetTotals,
  money,
  proposedOf,
} from "./budget-proposal.table"
import { formatNumber } from "./chat-format"
import { RequestNote } from "./request-frame"

type BudgetLimit = {
  /** The account's monthly limit, in dollars. */
  monthly: number
  /** How much of the limit the proposal uses: from 90 on, the note turns amber. */
  usedPercent: number
}

type BudgetOverLimit = {
  /** Who approves above the person's limit: "Ana Ribeiro" becomes "Ask Ana for approval". */
  approver: string
  message: React.ReactNode
}

type BudgetEffect = { label: React.ReactNode; icon?: Icon }

function partialNote(lines: BudgetLine[], values: BudgetValues) {
  const totals = budgetTotals(lines, values)
  const gap = totals.now - totals.proposed
  if (gap === 0) return undefined
  const failed = lines.filter((line) => line.result === "failed")
  const cuts = failed.every((line) => proposedOf(line, values) < line.current)
  const side = gap > 0 ? "above" : "below"
  return `Until ${cuts ? "the cut" : "the rest"} goes in, the total stays ${money(Math.abs(gap))} ${side} the plan.`
}

type BudgetNotesProps = {
  lines: BudgetLine[]
  values: BudgetValues
  partial: boolean
  adjusting: boolean
  effect?: BudgetEffect
  limit?: BudgetLimit
  overLimit?: BudgetOverLimit
}

function BudgetNotes({ limit, effect, overLimit, ...props }: BudgetNotesProps) {
  const partial = props.partial && partialNote(props.lines, props.values)
  const high = limit !== undefined && limit.usedPercent >= 90
  const monthly = limit && money(limit.monthly)
  const used =
    limit && `${formatNumber(limit.usedPercent, { fractionDigits: 0 })}%`
  const notes = [
    partial && (
      <RequestNote key="partial" icon={IconAlertTriangle} tone="warning">
        {partial}
      </RequestNote>
    ),
    effect && !props.adjusting && !props.partial && (
      <RequestNote key="effect" icon={effect.icon ?? IconChartLine}>
        {effect.label}
      </RequestNote>
    ),
    overLimit && !props.partial && (
      <RequestNote key="over" icon={IconAlertTriangle} tone="warning">
        {overLimit.message}
      </RequestNote>
    ),
    limit && !props.partial && (
      <RequestNote
        key="limit"
        icon={IconShieldCheck}
        tone={high ? "warning" : "muted"}
      >
        {high
          ? `Monthly limit of ${monthly}: goes to ${used} used`
          : `Within the monthly limit of ${monthly} (${used} used)`}
      </RequestNote>
    ),
  ].filter(Boolean)
  if (notes.length === 0) return null
  return <div className="mt-2.5 grid gap-1">{notes}</div>
}

type StaleNoteProps = React.PropsWithChildren<{
  onRefresh?: () => void
  ref?: React.Ref<HTMLDivElement>
}>

function StaleNote({ children, onRefresh, ref }: StaleNoteProps) {
  return (
    <div
      ref={ref}
      className="mb-2.5 flex items-center gap-2 rounded-lg bg-status-warning/10 py-1.5 pr-1.5 pl-2.5 text-[13px] leading-[18px] text-status-warning-text"
    >
      <IconRefreshAlert
        aria-hidden="true"
        stroke={1.75}
        className="size-3.5 shrink-0"
      />
      <span className="min-w-0 flex-1">
        The amounts changed since the proposal: {children}
      </span>
      {onRefresh && (
        <Button
          variant="raised"
          size="compact"
          className="text-status-warning-text hover:text-status-warning-text"
          onClick={onRefresh}
        >
          Refresh
        </Button>
      )}
    </div>
  )
}

export type { BudgetEffect, BudgetLimit, BudgetOverLimit }
export { BudgetNotes, StaleNote }
