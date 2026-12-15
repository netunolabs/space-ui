"use client"

import {
  IconChevronDown,
  IconChevronUp,
  IconSelector,
} from "@tabler/icons-react"
import { cn } from "cn"

import { formatNumber } from "./chat-format"
import { useControllableState } from "./chat-hooks"
import { ChatProseTable } from "./chat-prose"
import { type MetricKind, precise } from "./metrics-block.stats"

type MetricsColumn = {
  id: string
  label: string
  /** Com tipo, a coluna é numérica: alinha à direita e ordena pelo número. */
  kind?: MetricKind | "integer"
}

type MetricsRow = { id: string; cells: Record<string, string | number> }

type MetricsSort = { column: string; direction: "ascending" | "descending" }

type MetricsTableProps = {
  /** Lida antes da ordem: "Conjuntos de anúncios da Campanha Natal 2026, últimos 7 dias". */
  caption: string
  columns: MetricsColumn[]
  rows: MetricsRow[]
  sort?: MetricsSort | null
  defaultSort?: MetricsSort | null
  onSortChange?: (sort: MetricsSort | null) => void
}

type Cell = string | number | null | undefined

const missing = (value: Cell): value is null | undefined =>
  value === undefined || value === null

function cellText(value: Cell, kind?: MetricsColumn["kind"]) {
  if (missing(value)) return "—"
  if (typeof value === "string" || !kind) return String(value)
  return kind === "integer"
    ? formatNumber(value, { fractionDigits: 0 })
    : precise[kind](value)
}

function compare(a: string | number, b: string | number) {
  return typeof a === "number" && typeof b === "number"
    ? a - b
    : String(a).localeCompare(String(b), "pt-BR")
}

/* A linha sem a célula da coluna fica no fim nas duas direções. */
function sortRows(rows: MetricsRow[], order?: MetricsSort | null) {
  if (!order) return rows
  const sign = order.direction === "ascending" ? 1 : -1
  return [...rows].sort((a, b) => {
    const x: Cell = a.cells[order.column]
    const y: Cell = b.cells[order.column]
    if (missing(x) || missing(y)) return Number(missing(x)) - Number(missing(y))
    return sign * compare(x, y)
  })
}

/* O primeiro clique põe número do maior para o menor e texto de A a Z; o segundo inverte. */
function nextSort(
  order: MetricsSort | null | undefined,
  column: MetricsColumn,
): MetricsSort {
  if (order?.column === column.id)
    return {
      column: column.id,
      direction: order.direction === "ascending" ? "descending" : "ascending",
    }
  return {
    column: column.id,
    direction: column.kind ? "descending" : "ascending",
  }
}

function orderText(column: MetricsColumn, order: MetricsSort) {
  const up = order.direction === "ascending"
  if (column.kind) return up ? "do menor para o maior" : "do maior para o menor"
  return up ? "de A a Z" : "de Z a A"
}

function MetricsTable({
  caption,
  columns,
  rows,
  sort,
  defaultSort = null,
  onSortChange,
}: MetricsTableProps) {
  const [order, setOrder] = useControllableState({
    value: sort,
    defaultValue: defaultSort,
    onChange: onSortChange,
  })
  const active = columns.find((column) => column.id === order?.column)
  const sorted = sortRows(rows, order)
  return (
    <ChatProseTable
      label={caption}
      className="w-full border-collapse text-sm"
      data-slot="metrics-table"
    >
      <caption className="sr-only">
        {active && order
          ? `${caption}, ordenados por ${active.label}, ${orderText(active, order)}`
          : caption}
      </caption>
      <thead>
        <tr>
          {columns.map((column) => {
            const state =
              order?.column === column.id ? order.direction : undefined
            const Glyph =
              state === "ascending"
                ? IconChevronUp
                : state === "descending"
                  ? IconChevronDown
                  : IconSelector
            return (
              <th
                key={column.id}
                scope="col"
                aria-sort={state}
                className={cn(
                  "h-8 border-t border-border-subtle px-3 text-xs font-medium whitespace-nowrap",
                  column.kind ? "text-right" : "text-left",
                  state ? "text-foreground" : "text-muted-foreground",
                )}
              >
                <button
                  type="button"
                  onClick={() => setOrder(nextSort(order, column))}
                  className="-mx-1 inline-flex h-6 items-center gap-0.5 rounded-md px-1 outline-none hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
                >
                  {column.label}
                  <Glyph aria-hidden="true" stroke={1.75} className="size-3" />
                </button>
              </th>
            )
          })}
        </tr>
      </thead>
      <tbody>
        {sorted.map((row) => (
          <tr key={row.id}>
            {columns.map((column) => (
              <td
                key={column.id}
                className={cn(
                  "h-8 border-t border-border-subtle px-3 whitespace-nowrap",
                  column.kind && "text-right tabular-nums",
                )}
              >
                {cellText(row.cells[column.id], column.kind)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </ChatProseTable>
  )
}

export type { MetricsColumn, MetricsRow, MetricsSort, MetricsTableProps }
export { MetricsTable }
