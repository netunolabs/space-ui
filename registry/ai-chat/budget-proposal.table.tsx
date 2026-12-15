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
  /** O nome da campanha ou do conjunto. */
  name: string
  /** O orçamento diário de hoje, em reais. */
  current: number
  /** O orçamento diário proposto, em reais. */
  proposed: number
  /** O valor de quando a proposta foi feita, se mudou depois: aparece riscado. */
  previous?: number
  /** Aplicada em parte: o que entrou e o que não entrou. */
  result?: "applied" | "failed"
  /** Por que não entrou: "O Meta Ads recusou: a campanha está em revisão." */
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
  /** O total acima do planejado (aplicada em parte) sobe em âmbar, não em verde. */
  tone?: keyof typeof deltaTones
}

/* Corte não é erro: só o aumento ganha cor. O leitor de tela ouve a variação por extenso. */
function Delta({ amount, busy, same = "sem mudança", tone }: DeltaProps) {
  const dir = amount > 0 ? "up" : amount < 0 ? "down" : "same"
  const Glyph = dir === "up" ? IconArrowUp : IconArrowDown
  const verb = dir === "up" ? "aumenta" : "diminui"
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
          , {verb} {formatCount(Math.abs(amount), "real", "reais")} por dia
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
      {applied ? "aplicado" : "não aplicado"}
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

/* O parseAmount lê o ponto como milhar: os centavos vão para o campo com vírgula. */
const editable = (amount: number) => String(amount).replace(".", ",")

/* Enter arredonda e passa para o próximo (sair do campo também arredonda); o Esc sobe para a tabela. */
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
        R$
      </span>
      <Input
        value={draft ?? editable(amount)}
        inputMode="decimal"
        autoComplete="off"
        aria-label={`Proposto para ${line.name}, em reais por dia`}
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
  /** `result` troca as colunas para antes, agora e resultado (aplicada em parte). */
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

/* Num cartão estreito, a última coluna desce para baixo do valor; a cópia escondida some do leitor de tela. */
function Narrow({ children }: React.PropsWithChildren) {
  return (
    <span className="mt-0.5 hidden text-xs leading-4 @max-[26rem]:block">
      {children}
    </span>
  )
}

const captions = {
  diff: "Orçamento diário por campanha: atual, proposto e variação",
  stale: "Orçamento diário por campanha, com valores desatualizados",
  result: "Resultado por campanha",
}

const heads = {
  diff: ["Campanha", "Atual", "Proposto", "Variação"],
  result: ["Campanha", "Antes", "Agora", "Resultado"],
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
            <span className="sr-only">, era </span>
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
      same="igual"
      tone={over ? "warning" : undefined}
    />
  )
  return (
    <tfoot className="font-medium [&_td]:border-border [&_th]:border-border">
      <tr>
        <th scope="row" className={cn(td, "text-left font-medium")}>
          Total diário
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

/* Rola de lado só se nem o layout estreito couber: aí vira uma região no Tab, como a tabela da prosa. */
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
