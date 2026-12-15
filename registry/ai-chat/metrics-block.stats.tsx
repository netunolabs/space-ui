"use client"

import { IconArrowDownRight, IconArrowUpRight } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import { Skeleton } from "./activity-motion"
import {
  formatCompact,
  formatCurrency,
  formatNumber,
  formatPercent,
} from "./chat-format"

type MetricKind =
  | "currency"
  | "currency-cents"
  | "compact"
  | "number"
  | "percent"

type MetricStat = {
  label: string
  value: number
  /** O valor do período anterior: dá a variação. */
  previous?: number
  kind?: MetricKind
  /** `up` quando subir é bom (alcance), `down` quando cair é bom (CPA); sem ele, a variação é neutra. */
  better?: "up" | "down"
  /** `absolute` mostra a diferença ("−0,4"), e não a porcentagem. */
  change?: "percent" | "absolute"
  /** A unidade lida depois do valor: "pessoas". */
  unit?: string
  /** O número exato do tooltip, como "R$ 23,40 por compra"; sem ele, o valor sem arredondar. */
  exact?: string
  /** A definição do tooltip: "CPA: custo por aquisição." */
  definition?: string
  trend?: number[]
  /** A pergunta que o clique manda ao `onAsk`, como "Por que o CPA subiu?"; sem ela, a célula não é botão. */
  question?: string
}

/* Três algarismos no compacto: "412 mil", "48,2 mil", "1,2 mi". */
function compact(value: number) {
  const size = Math.abs(value)
  const group = Math.floor(Math.log10(Math.max(size, 1)) / 3)
  const mantissa = size / 1000 ** group
  return formatCompact(value, { fractionDigits: mantissa >= 100 ? 0 : 1 })
}

const shown: Record<MetricKind, (value: number) => string> = {
  currency: (value) => formatCurrency(value, { cents: false }),
  "currency-cents": (value) => formatCurrency(value),
  compact,
  number: (value) => formatNumber(value, { fractionDigits: 1 }),
  percent: (value) => formatPercent(value),
}

const precise: Record<MetricKind, (value: number) => string> = {
  currency: (value) => formatCurrency(value),
  "currency-cents": (value) => formatCurrency(value),
  compact: (value) => formatNumber(value, { fractionDigits: 0 }),
  number: (value) => formatNumber(value),
  percent: (value) => formatPercent(value, { fractionDigits: 2 }),
}

const formatMetric = (value: number, kind: MetricKind = "number") =>
  shown[kind](value)

type Delta = {
  text: string
  direction: number
  verdict?: "melhor" | "pior"
  /** O período anterior foi zero: não há porcentagem, e o texto diz de onde partiu. */
  from?: string
}

function verdictOf(stat: MetricStat, direction: number) {
  if (stat.better === undefined) return undefined
  return direction > 0 === (stat.better === "up") ? "melhor" : "pior"
}

function deltaOf(stat: MetricStat): Delta | undefined {
  const { value, previous } = stat
  if (previous === undefined || !Number.isFinite(value + previous))
    return undefined
  const diff = value - previous
  const absolute = stat.change === "absolute"
  if (!absolute && previous === 0 && diff !== 0) {
    const from = formatMetric(previous, stat.kind)
    const direction = Math.sign(diff)
    return {
      text: `antes ${from}`,
      direction,
      verdict: verdictOf(stat, direction),
      from,
    }
  }
  const amount = absolute
    ? Math.round(diff * 10) / 10
    : Math.round((diff / (Math.abs(previous) || 1)) * 100)
  if (amount === 0) return { text: absolute ? "0" : "0%", direction: 0 }
  const direction = Math.sign(amount)
  const text = absolute
    ? formatNumber(amount, { signed: true, fractionDigits: 1 })
    : formatPercent(amount, { signed: true, fractionDigits: 0 })
  return { text, direction, verdict: verdictOf(stat, direction) }
}

/* O nome do botão: valor, para onde foi, contra quê e se é bom. O que se vê fica fora do nome. */
function spokenStat(stat: MetricStat, comparison: string) {
  const value = [stat.label, formatMetric(stat.value, stat.kind), stat.unit]
    .filter(Boolean)
    .join(" ")
  const delta = deltaOf(stat)
  if (!delta) return value
  if (delta.direction === 0) return `${value}, igual em relação ${comparison}`
  const size = delta.from ? `de ${delta.from}` : delta.text.replace(/^[+−]/, "")
  const moved = `${delta.direction > 0 ? "subiu" : "caiu"} ${size} em relação ${comparison}`
  return [value, moved, delta.verdict].filter(Boolean).join(", ")
}

function Sparkline({ points }: { points: number[] }) {
  const low = Math.min(...points)
  const span = Math.max(...points) - low || 1
  const step = 62 / Math.max(points.length - 1, 1)
  const line = points
    .map(
      (point, index) =>
        `${1 + index * step},${19 - ((point - low) / span) * 16}`,
    )
    .join(" ")
  return (
    <svg
      viewBox="0 0 64 20"
      aria-hidden="true"
      className="mb-1 hidden h-5 w-16 flex-none @min-[480px]:block"
    >
      <polyline
        points={line}
        className="fill-none stroke-foreground/60"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const tones = {
  melhor: "text-status-success-text",
  pior: "text-status-danger-text",
} as const

type MetricCellProps = {
  stat: MetricStat
  comparison: string
  onAsk?: (question: string) => void
}

const cell =
  "grid min-w-0 content-start gap-0.5 bg-card px-3 py-2.5 text-left outline-none transition-colors focus-visible:inset-ring-2 focus-visible:inset-ring-ring reduced-motion:transition-none"

/* Só é botão com `onAsk` e `question`; sem eles, é um grupo focável que o texto lido nomeia, e o tooltip fica de descrição. */
function MetricCell({ stat, comparison, onAsk }: MetricCellProps) {
  const delta = deltaOf(stat)
  const Arrow =
    delta && delta.direction < 0 ? IconArrowDownRight : IconArrowUpRight
  const kind = stat.kind ?? "number"
  const { question } = stat
  const spokenId = React.useId()
  const trigger =
    onAsk && question ? (
      <button
        type="button"
        onClick={() => onAsk(question)}
        data-slot="metric-stat"
        className={cn(cell, "hover:bg-accent/50")}
      />
    ) : (
      // biome-ignore lint/a11y/useSemanticElements: o grupo só dá nome à célula; não há campos de formulário.
      <div
        role="group"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: o foco só abre o tooltip com o valor exato; não há ação.
        tabIndex={0}
        aria-labelledby={spokenId}
        data-slot="metric-stat"
        className={cell}
      />
    )
  return (
    <Tooltip>
      <TooltipTrigger render={trigger}>
        <span id={spokenId} className="sr-only">
          {spokenStat(stat, comparison)}
        </span>
        <span
          aria-hidden="true"
          className="text-xs leading-4 text-muted-foreground"
        >
          {stat.label}
        </span>
        <span
          aria-hidden="true"
          className="flex items-end justify-between gap-2 text-xl leading-7 font-medium tracking-[-0.02em] whitespace-nowrap tabular-nums"
        >
          {formatMetric(stat.value, kind)}
          {stat.trend && stat.trend.length > 1 && (
            <Sparkline points={stat.trend} />
          )}
        </span>
        {delta && (
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex items-center gap-0.5 text-xs leading-4 tabular-nums",
              delta.verdict ? tones[delta.verdict] : "text-muted-foreground",
            )}
          >
            {delta.direction !== 0 && (
              <Arrow aria-hidden="true" stroke={1.75} className="size-3" />
            )}
            {delta.text}
            {delta.verdict && `${delta.from ? " ·" : ""} ${delta.verdict}`}
          </span>
        )}
      </TooltipTrigger>
      <TooltipContent className="block max-w-60 font-medium">
        <b className="font-semibold">
          {stat.exact ?? precise[kind](stat.value)}
        </b>
        {(stat.previous !== undefined || stat.definition) && (
          <span className="block font-normal opacity-80">
            {stat.previous !== undefined &&
              `Antes: ${precise[kind](stat.previous)}. `}
            {stat.definition}
          </span>
        )}
      </TooltipContent>
    </Tooltip>
  )
}

function MetricSkeleton({ label }: { label: string }) {
  return (
    <div className="grid content-start gap-0.5 bg-card px-3 py-2.5">
      <span className="text-xs leading-4 text-muted-foreground">{label}</span>
      <Skeleton className="my-0.5 h-6 w-18 rounded-md" />
      <Skeleton className="h-3 w-11 rounded-sm" />
    </div>
  )
}

type MetricStatsProps = {
  stats: MetricStat[]
  loading?: boolean
  comparison: string
  onAsk?: (question: string) => void
}

/* Menos de 480px de coluna põe duas por linha; a linha de 1px entre elas é o fundo aparecendo no vão. */
function MetricStats({ stats, loading, comparison, onAsk }: MetricStatsProps) {
  const grid = cn(
    "grid grid-cols-2 gap-px bg-border @min-[480px]:grid-cols-(--metric-columns)",
  )
  const style = {
    "--metric-columns": `repeat(${Math.max(stats.length, 1)}, minmax(0, 1fr))`,
  } as React.CSSProperties
  if (loading)
    return (
      // biome-ignore lint/a11y/useSemanticElements: o grupo só junta os esqueletos sob um nome, não há campos de formulário.
      <div
        role="group"
        aria-busy="true"
        aria-label="Carregando métricas"
        style={style}
        className={grid}
      >
        {stats.map((stat) => (
          <MetricSkeleton key={stat.label} label={stat.label} />
        ))}
      </div>
    )
  return (
    <div style={style} className={grid}>
      {stats.map((stat) => (
        <MetricCell
          key={stat.label}
          stat={stat}
          comparison={comparison}
          onAsk={onAsk}
        />
      ))}
    </div>
  )
}

export type { MetricKind, MetricStat }
export { formatMetric, MetricStats, precise }
