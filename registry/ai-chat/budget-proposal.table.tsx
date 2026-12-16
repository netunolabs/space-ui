"use client"

import {
  IconArrowDown,
  IconArrowUp,
  IconCheck,
  IconX,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Input, InputGroup } from "@/components/ui/input"

import { Spinner } from "./activity-motion"
import { formatCount, formatCurrency, parseAmount } from "./chat-format"
import { useOverflow } from "./chat-hooks"

type BudgetLine = {
  id: string
  /** The name of the campaign or ad set. */
  name: string
  /** Today's daily budget, in dollars. */
  current: number
  /** The proposed daily budget, in dollars. */
  proposed: number
  /** The amount when the proposal was made, if it changed later: shown struck through. */
  previous?: number
  /** Partly applied: what went in and what didn't. */
  result?: "applied" | "failed"
  /** Why it didn't go in: "Meta Ads rejected it: the campaign is under review." */
  reason?: string
}

type BudgetValues = Record<string, number>

const money = (value: number) =>
  formatCurrency(value, { cents: !Number.isInteger(value) })

const deltaTones = {
  up: "text-status-success-text",
  down: "text-muted-foreground",
  same: "text-faint-foreground",
  warning: "text-status-warning-text",
}

type DeltaProps = {
  amount: number
  busy?: boolean
  same?: string
  /** A total above the plan (partly applied) goes up in amber, not green. */
  tone?: keyof typeof deltaTones
}

/* A cut is not an error: only an increase gets color. Screen readers hear the change in full. */
function Delta({ amount, busy, same = "no change", tone }: DeltaProps) {
  const dir = amount > 0 ? "up" : amount < 0 ? "down" : "same"
  const Glyph = dir === "up" ? IconArrowUp : IconArrowDown
  const verb = dir === "up" ? "goes up" : "goes down"
  return (
    <span
      data-dir={dir}
      className={cn(
        "inline-flex items-center gap-0.75",
        deltaTones[tone ?? dir],
      )}
    >
      {busy ? (
        <Spinner className="size-3 text-icon" />
      ) : (
        dir !== "same" && (
          <Glyph aria-hidden="true" stroke={1.75} className="size-3" />
        )
      )}
      {dir === "same"
        ? same
        : formatCurrency(amount, { signed: true, cents: false })}
      {dir !== "same" && (
        <span className="sr-only">
          , {verb} {formatCount(Math.abs(amount), "dollar", "dollars")} a day
        </span>
      )}
    </span>
  )
}

function Outcome({ line, changed }: { line: BudgetLine; changed: boolean }) {
  if (!changed || !line.result) return <Delta amount={0} />
  const applied = line.result === "applied"
  const Glyph = applied ? IconCheck : IconX
  return (
    <span
      data-result={line.result}
      className={cn(
        "inline-flex items-center gap-0.75",
        applied ? "text-status-success-text" : "text-status-danger-text",
      )}
    >
      <Glyph aria-hidden="true" stroke={1.75} className="size-3" />
      {applied ? "applied" : "not applied"}
    </span>
  )
}

function Bar({ ratio }: { ratio: number }) {
  return (
    <div
      aria-hidden="true"
      className="mt-1.5 h-1 max-w-45 overflow-hidden rounded-xs bg-accent"
    >
      <span
        className="block h-full rounded-[inherit] bg-foreground/60"
        style={{ width: `${Math.round(Math.min(1, ratio) * 1000) / 10}%` }}
      />
    </div>
  )
}

type ProposedInputProps = {
  line: BudgetLine
  amount: number
  onAmount: (id: string, amount: number) => void
  onCommit: (id: string, amount: number) => void
}

/* parseAmount reads the comma as a thousands separator: cents go to the field with a period. */
const editable = (amount: number) => String(amount)

/* Enter rounds and moves to the next one (leaving the field rounds too); Esc bubbles up to the table. */
function ProposedInput({
  line,
  amount,
  onAmount,
  onCommit,
}: ProposedInputProps) {
  const [draft, setDraft] = React.useState<string>()
  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return
    event.preventDefault()
    const typed = parseAmount(draft ?? editable(amount))
    setDraft(undefined)
    onCommit(line.id, Number.isNaN(typed) ? amount : Math.round(typed))
    const inputs = Array.from(
      event.currentTarget.closest("tbody")?.querySelectorAll("input") ?? [],
    )
    inputs[inputs.indexOf(event.currentTarget) + 1]?.focus()
  }
  return (
    <InputGroup className="-my-1.5 ms-auto h-8 w-28 rounded-md bg-background ps-2 @max-[26rem]:w-20 dark:bg-background">
      <span aria-hidden="true" className="text-sm text-muted-foreground">
        $
      </span>
      <Input
        value={draft ?? editable(amount)}
        inputMode="decimal"
        autoComplete="off"
        aria-label={`Proposed for ${line.name}, in dollars a day`}
        className="pe-2 text-right tabular-nums"
        onChange={(event) => {
          setDraft(event.target.value)
          const typed = parseAmount(event.target.value)
          if (!Number.isNaN(typed)) onAmount(line.id, typed)
        }}
        onBlur={() => {
          const typed = parseAmount(draft ?? "")
          setDraft(undefined)
          if (!Number.isNaN(typed)) onAmount(line.id, Math.round(typed))
        }}
        onKeyDown={onKeyDown}
      />
    </InputGroup>
  )
}

type BudgetTableProps = {
  lines: BudgetLine[]
  values: BudgetValues
  /** `result` switches the columns to before, now and result (partly applied). */
  mode: "diff" | "result"
  adjusting?: boolean
  applying?: boolean
  stale?: boolean
  totalNote?: React.ReactNode
  onAmount: (id: string, amount: number) => void
  onCommit: (id: string, amount: number) => void
  onEscape: () => void
}

const cell = "px-3 @max-[28rem]:px-2 @max-[26rem]:px-1.5"
const th = cn(
  cell,
  "border-b border-border-subtle pt-2 pb-1.5 text-left text-xs leading-4 font-medium whitespace-nowrap text-muted-foreground",
)
const td = cn(cell, "border-t border-border-subtle py-2 align-top")
const rowHead = cn(td, "text-left font-normal")
const num = "text-right whitespace-nowrap"
const wideOnly = "@max-[26rem]:hidden"

/* In a narrow card, the last column drops below the amount; the hidden copy is out of the screen reader's way. */
function Narrow({ children }: React.PropsWithChildren) {
  return (
    <span className="mt-0.5 hidden text-xs leading-4 @max-[26rem]:block">
      {children}
    </span>
  )
}

const captions = {
  diff: "Daily budget per campaign: current, proposed and change",
  stale: "Daily budget per campaign, with outdated amounts",
  result: "Result per campaign",
}

const heads = {
  diff: ["Campaign", "Current", "Proposed", "Change"],
  result: ["Campaign", "Before", "Now", "Result"],
}

function proposedOf(line: BudgetLine, values: BudgetValues) {
  return values[line.id] ?? line.proposed
}

function nowOf(line: BudgetLine, values: BudgetValues) {
  return line.result === "applied" ? proposedOf(line, values) : line.current
}

function Row(props: BudgetTableProps & { line: BudgetLine; max: number }) {
  const { line, values, mode } = props
  const proposed = proposedOf(line, values)
  const changed = proposed !== line.current
  if (mode === "result") {
    const outcome = <Outcome line={line} changed={changed} />
    return (
      <tr data-result={line.result}>
        <th scope="row" className={rowHead}>
          {line.name}
          {line.reason && (
            <span className="mt-0.5 block text-xs leading-4 text-status-danger-text">
              {line.reason}
            </span>
          )}
        </th>
        <td className={cn(td, num)}>{money(line.current)}</td>
        <td className={cn(td, num)}>
          {money(nowOf(line, values))}
          <Narrow>{outcome}</Narrow>
        </td>
        <td className={cn(td, num, wideOnly)}>{outcome}</td>
      </tr>
    )
  }
  const delta = (
    <Delta amount={proposed - line.current} busy={props.applying && changed} />
  )
  return (
    <tr data-changed={changed || undefined}>
      <th scope="row" className={rowHead}>
        {line.name}
        {!props.stale && <Bar ratio={props.max ? proposed / props.max : 0} />}
      </th>
      <td className={cn(td, num)}>
        {money(line.current)}
        {line.previous !== undefined && (
          <span className="block text-xs leading-4 text-faint-foreground line-through">
            <span className="sr-only">, was </span>
            {money(line.previous)}
          </span>
        )}
      </td>
      <td className={cn(td, num)}>
        {props.adjusting ? (
          <ProposedInput
            line={line}
            amount={proposed}
            onAmount={props.onAmount}
            onCommit={props.onCommit}
          />
        ) : (
          money(proposed)
        )}
        <Narrow>
          <span className={cn(props.adjusting && "mt-2 block")}>{delta}</span>
        </Narrow>
      </td>
      <td className={cn(td, num, wideOnly)}>{delta}</td>
    </tr>
  )
}

function budgetTotals(lines: BudgetLine[], values: BudgetValues) {
  let current = 0
  let proposed = 0
  let now = 0
  for (const line of lines) {
    current += line.current
    proposed += proposedOf(line, values)
    now += nowOf(line, values)
  }
  return { current, proposed, now }
}

function Totals(props: BudgetTableProps) {
  const { lines, values, mode } = props
  const totals = budgetTotals(lines, values)
  const after = mode === "result" ? totals.now : totals.proposed
  const over = mode === "result" && after > totals.current
  const delta = (
    <Delta
      amount={after - totals.current}
      same="same"
      tone={over ? "warning" : undefined}
    />
  )
  return (
    <tfoot className="font-medium [&_td]:border-border [&_th]:border-border">
      <tr>
        <th scope="row" className={cn(td, "text-left font-medium")}>
          Daily total
          {props.totalNote && (
            <span className="font-normal text-muted-foreground">
              {" "}
              · {props.totalNote}
            </span>
          )}
        </th>
        <td className={cn(td, num)}>{money(totals.current)}</td>
        <td className={cn(td, num)}>
          {money(after)}
          <Narrow>{delta}</Narrow>
        </td>
        <td className={cn(td, num, wideOnly)}>{delta}</td>
      </tr>
    </tfoot>
  )
}

/* Scrolls sideways only if even the narrow layout doesn't fit: then it is a region in the Tab order, like the prose table. */
function BudgetTable(props: BudgetTableProps) {
  const { lines, values, mode } = props
  const [box, setBox] = React.useState<HTMLDivElement | null>(null)
  const overflows = useOverflow(box, "x")
  const caption = captions[props.stale && mode === "diff" ? "stale" : mode]
  const max = Math.max(0, ...lines.map((line) => proposedOf(line, values)))
  const shown =
    mode === "result"
      ? lines.filter((line) => proposedOf(line, values) !== line.current)
      : lines
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "Escape" || !props.adjusting) return
    event.preventDefault()
    props.onEscape()
  }
  return (
    <div
      ref={setBox}
      {...(overflows && { role: "region", "aria-label": caption, tabIndex: 0 })}
      className="@container overflow-x-auto outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ring"
    >
      <table
        data-slot="budget-table"
        onKeyDown={onKeyDown}
        className="w-full border-collapse text-sm leading-5 tabular-nums [&_tbody>tr:first-child>*]:border-t-0"
      >
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {heads[mode].map((head, index) => (
              <th
                key={head}
                scope="col"
                className={cn(
                  th,
                  index > 0 && "text-right",
                  index === 3 && wideOnly,
                )}
              >
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {shown.map((line) => (
            <Row key={line.id} {...props} line={line} max={max} />
          ))}
        </tbody>
        {!props.stale && <Totals {...props} />}
      </table>
    </div>
  )
}

export type { BudgetLine, BudgetTableProps, BudgetValues }
export { BudgetTable, budgetTotals, money, proposedOf }
