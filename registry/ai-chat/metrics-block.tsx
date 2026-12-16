"use client"

import {
  type Icon,
  IconAlertTriangle,
  IconBrandGoogle,
  IconBrandMeta,
  IconBrandTiktok,
  IconChevronDown,
  IconClock,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Menu,
  MenuContent,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "@/components/ui/menu"

import { ShineText } from "./activity-motion"
import { type DateInput, formatRelative, toDate } from "./chat-format"
import { useControllableState, useHydrated, useRetryFocus } from "./chat-hooks"
import { ChatProseLink, textLink } from "./chat-prose"
import { useNow } from "./chat-time"
import { type MetricStat, MetricStats } from "./metrics-block.stats"
import { MetricsTable, type MetricsTableProps } from "./metrics-block.table"

type MetricsPlatform = "meta" | "google" | "tiktok"

const platforms: Record<MetricsPlatform, { icon: Icon; label: string }> = {
  meta: { icon: IconBrandMeta, label: "Meta Ads" },
  google: { icon: IconBrandGoogle, label: "Google Ads" },
  tiktok: { icon: IconBrandTiktok, label: "TikTok Ads" },
}

type MetricsPeriod = {
  value: string
  label: string
  /** How the comparison is read: "the previous 7 days". */
  comparison: string
}

const PERIODS: MetricsPeriod[] = [
  { value: "7d", label: "Last 7 days", comparison: "the previous 7 days" },
  {
    value: "14d",
    label: "Last 14 days",
    comparison: "the previous 14 days",
  },
  {
    value: "30d",
    label: "Last 30 days",
    comparison: "the previous 30 days",
  },
  { value: "month", label: "This month", comparison: "the previous month" },
]

const DAY = 86_400_000

type UpdatedProps = {
  updatedAt?: DateInput
  now?: DateInput
  refreshing?: boolean
  onRefresh?: () => void
  className?: string
}

/* Past 24 h, the time turns amber with the clock and offers "Refresh": color is not the only sign. */
function Updated({
  updatedAt,
  now,
  refreshing,
  onRefresh,
  className,
}: UpdatedProps) {
  const hydrated = useHydrated()
  const live = useNow(60_000, now === undefined && updatedAt !== undefined)
  const base = "items-center gap-1 text-xs whitespace-nowrap"
  if (refreshing)
    return (
      <span className={cn(base, className)}>
        <ShineText>updating…</ShineText>
      </span>
    )
  if (updatedAt === undefined || (now === undefined && !hydrated)) return null
  const at = now ?? live
  const stale = toDate(at).getTime() - toDate(updatedAt).getTime() > DAY
  return (
    <span
      data-stale={stale || undefined}
      className={cn(
        base,
        stale ? "text-status-warning-text" : "text-faint-foreground",
        className,
      )}
    >
      {stale && (
        <IconClock aria-hidden="true" stroke={1.75} className="size-3" />
      )}
      updated {formatRelative(updatedAt, at)}
      {stale && onRefresh && (
        <Button variant="quiet" size="xs" onClick={onRefresh} className="ml-2">
          Refresh
        </Button>
      )}
    </span>
  )
}

type PeriodMenuProps = {
  periods: MetricsPeriod[]
  current: MetricsPeriod
  onChange: (value: string) => void
}

function PeriodMenu({ periods: options, current, onChange }: PeriodMenuProps) {
  return (
    <Menu>
      <MenuTrigger
        aria-label={`Period: ${current.label}`}
        className="inline-flex h-6 items-center gap-0.5 rounded-md bg-surface-recessed pr-1 pl-2 text-xs font-medium whitespace-nowrap outline-none hover:bg-state-active focus-visible:ring-[3px] focus-visible:ring-ring data-popup-open:bg-state-active"
      >
        {current.label}
        <IconChevronDown
          aria-hidden="true"
          stroke={1.75}
          className="size-3 text-icon"
        />
      </MenuTrigger>
      <MenuContent align="start">
        <MenuRadioGroup
          value={current.value}
          onValueChange={(value) => onChange(String(value))}
        >
          {options.map((option) => (
            <MenuRadioItem
              key={option.value}
              value={option.value}
              closeOnSelect
            >
              {option.label}
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  )
}

type MetricsBlockProps = UpdatedProps & {
  /** The account or campaign: "Holiday 2026 campaign". */
  title: string
  platforms?: MetricsPlatform[]
  stats: MetricStat[]
  status?: "loading" | "ready" | "empty"
  periods?: MetricsPeriod[]
  period?: string
  defaultPeriod?: string
  onPeriodChange?: (period: string) => void
  /** The partial data notice, such as "Google Ads didn't come through · the numbers below are only from Meta Ads". */
  partial?: React.ReactNode
  onRetry?: () => void
  emptyMessage?: React.ReactNode
  emptyAction?: { label: string; onClick: () => void }
  table?: MetricsTableProps
  link?: { label: string; href: string }
  /** Clicking a number sends its question, such as "Why did CPA go up?". */
  onAsk?: (question: string) => void
}

function PartialNotice({
  partial,
  onRetry,
}: Pick<MetricsBlockProps, "partial" | "onRetry">) {
  return (
    <p className="flex flex-wrap items-center gap-1.5 border-b border-border-subtle px-3 py-2 text-[13px] leading-[18px] text-status-warning-text">
      <IconAlertTriangle
        aria-hidden="true"
        stroke={1.75}
        className="size-3.5 shrink-0"
      />
      <span>{partial}</span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className={cn(textLink, "text-inherit decoration-current/40")}
        >
          Try again
        </button>
      )}
    </p>
  )
}

function EmptyNotice({
  emptyMessage,
  emptyAction,
}: Pick<MetricsBlockProps, "emptyMessage" | "emptyAction">) {
  return (
    <div className="grid justify-items-start gap-2 px-3 py-4 text-[13px] leading-[18px] text-muted-foreground">
      <span>{emptyMessage}</span>
      {emptyAction && (
        <Button variant="raised" size="xs" onClick={emptyAction.onClick}>
          {emptyAction.label}
        </Button>
      )}
    </div>
  )
}

/* Refresh and Try again leave on refresh, or on a new time without `refreshing`:
   armed until it ends, focus goes to the block and not the body. */
function useKeptFocus(props: MetricsBlockProps, refreshing: boolean) {
  const root = React.useRef<HTMLDivElement>(null)
  const { updatedAt } = props
  const time = updatedAt === undefined ? "" : toDate(updatedAt).getTime()
  const state = `${props.status}-${refreshing}-${!!props.partial}-${time}`
  const arm = useRetryFocus(state, {
    container: root,
    settled: () => !refreshing,
  })
  const armed = (run: () => void) => () => {
    arm()
    run()
  }
  const { onRefresh, onRetry, emptyAction } = props
  return {
    root,
    onRefresh: onRefresh && armed(onRefresh),
    onRetry: onRetry && armed(onRetry),
    emptyAction: emptyAction && {
      ...emptyAction,
      onClick: armed(emptyAction.onClick),
    },
  }
}

/* In a narrow column (under 480px), the time moves from the header to the footer; without a link, the footer only exists there. */
function MetricsBlock(props: MetricsBlockProps) {
  const {
    title,
    stats,
    status = "ready",
    periods: options = PERIODS,
    table,
    link,
    className,
  } = props
  const [value, setValue] = useControllableState({
    value: props.period,
    defaultValue: props.defaultPeriod ?? options[0]?.value ?? "",
    onChange: props.onPeriodChange,
  })
  const current = options.find((option) => option.value === value) ?? options[0]
  const refreshing = props.refreshing ?? status === "loading"
  const { root, ...kept } = useKeptFocus(props, refreshing)
  const updated = { ...props, refreshing, onRefresh: kept.onRefresh }
  return (
    <div
      ref={root}
      tabIndex={-1}
      data-slot="metrics-block"
      data-status={status}
      className={cn(
        "@container my-3 overflow-hidden rounded-xl border border-border bg-card text-card-foreground outline-none",
        className,
      )}
    >
      <div className="flex min-h-10 flex-wrap items-center gap-2 border-b border-border-subtle px-3 py-1.5">
        {(props.platforms ?? ["meta"]).map((platform) => {
          const { icon: Glyph, label } = platforms[platform]
          return (
            <Glyph
              key={platform}
              role="img"
              aria-label={label}
              stroke={1.75}
              className="size-4 shrink-0"
            />
          )
        })}
        <span className="text-sm font-medium whitespace-nowrap">{title}</span>
        {current && (
          <PeriodMenu periods={options} current={current} onChange={setValue} />
        )}
        <Updated
          {...updated}
          className="ml-auto hidden @min-[480px]:inline-flex"
        />
      </div>
      {props.partial && status === "ready" && (
        <PartialNotice partial={props.partial} onRetry={kept.onRetry} />
      )}
      {status === "empty" ? (
        <EmptyNotice
          emptyMessage={props.emptyMessage}
          emptyAction={kept.emptyAction}
        />
      ) : (
        <MetricStats
          stats={stats}
          loading={status === "loading"}
          comparison={current?.comparison ?? ""}
          onAsk={props.onAsk}
        />
      )}
      {table && status === "ready" && (
        <div className="[&>[data-chat-prose]]:my-0">
          <MetricsTable {...table} />
        </div>
      )}
      {(link || props.updatedAt !== undefined) && (
        <div
          data-slot="metrics-block-footer"
          className={cn(
            "flex h-9 items-center gap-2 border-t border-border-subtle px-3 text-xs text-muted-foreground",
            !link && "@min-[480px]:hidden",
          )}
        >
          <Updated {...updated} className="inline-flex @min-[480px]:hidden" />
          {link && (
            <ChatProseLink
              href={link.href}
              external
              className={cn(
                textLink,
                "ml-auto no-underline hover:underline @min-[480px]:ml-0",
              )}
            >
              {link.label}
            </ChatProseLink>
          )}
        </div>
      )}
    </div>
  )
}

export type { MetricKind, MetricStat } from "./metrics-block.stats"
export type {
  MetricsColumn,
  MetricsRow,
  MetricsSort,
  MetricsTableProps,
} from "./metrics-block.table"
export type { MetricsBlockProps, MetricsPeriod, MetricsPlatform }
export { MetricsBlock }
