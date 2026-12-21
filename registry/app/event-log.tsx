"use client"

import { IconChevronRight } from "@tabler/icons-react"
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@ui-sdk/react/collapsible"
import { cn } from "cn"
import * as React from "react"

import { JsonView } from "./json-view"

type EventLogTone = "neutral" | "info" | "success" | "warning" | "danger"

type EventLogEntry = {
  readonly id: string
  /** In ms since the start of what the log follows, such as the request. */
  readonly at: number
  readonly kind: string
  readonly tone?: EventLogTone
  readonly summary: string
  /** Without it, the row doesn't expand. */
  readonly detail?: unknown
}

type EventLogProps = Omit<React.ComponentProps<"div">, "children"> & {
  events: readonly EventLogEntry[]
  emptyLabel?: React.ReactNode
  /** The list's accessible name. */
  label?: string
  formatTime?: (at: number) => string
  /** The depth at which each detail's JSON starts folded. */
  collapsedDepth?: number
  copyLabel?: string
  copiedLabel?: string
}

/* The colored tints are opaque: over the gray of a panel or a hover, a see-through one loses contrast with its text. */
const tones: Record<EventLogTone, string> = {
  neutral: "bg-foreground/6 text-muted-foreground",
  info: "bg-[color-mix(in_srgb,var(--status-info)_12%,var(--card))] text-status-info-text",
  success:
    "bg-[color-mix(in_srgb,var(--status-success)_12%,var(--card))] text-status-success-text",
  warning:
    "bg-[color-mix(in_srgb,var(--status-warning)_12%,var(--card))] text-status-warning-text",
  danger:
    "bg-[color-mix(in_srgb,var(--status-danger)_12%,var(--card))] text-status-danger-text",
}

/* Every row takes the columns of the list, so a long time widens them together; in a narrow panel the column starts smaller. */
const columns =
  "grid grid-cols-[1.25rem_minmax(min(4.5rem,24%),max-content)_minmax(0,1fr)] gap-x-1.5"

const line = "col-span-full grid min-w-0 grid-cols-subgrid"

const row = cn(line, "relative items-center rounded-md px-1 py-1 text-left")

function defaultTime(at: number) {
  return `+${Math.round(at)} ms`
}

function Cells({
  event,
  formatTime,
  expandable,
}: {
  event: EventLogEntry
  formatTime: (at: number) => string
  expandable: boolean
}) {
  return (
    <>
      {expandable ? (
        <IconChevronRight
          aria-hidden="true"
          className="size-3 text-faint-foreground transition-transform group-data-open/event:rotate-90 reduced-motion:transition-none"
        />
      ) : (
        <span aria-hidden="true" />
      )}
      <span className="text-right whitespace-nowrap text-faint-foreground tabular-nums group-hover/event:text-muted-foreground">
        {formatTime(event.at)}
      </span>
      <span className="grid grid-cols-[fit-content(60%)_minmax(0,1fr)] gap-x-1.5 @max-xs/event-log:grid-cols-1">
        <span
          data-slot="event-log-kind"
          title={event.kind}
          className={cn(
            "truncate rounded-sm px-1.5 leading-[18px] font-medium @max-xs/event-log:max-w-full @max-xs/event-log:justify-self-start",
            tones[event.tone ?? "neutral"],
          )}
        >
          {event.kind}
        </span>
        <span
          title={event.summary}
          className="truncate leading-[18px] text-muted-foreground"
        >
          {event.summary}
        </span>
      </span>
    </>
  )
}

type EventRowProps = {
  event: EventLogEntry
  formatTime: (at: number) => string
  collapsedDepth?: number
  copyLabel?: string
  copiedLabel?: string
}

/* Memoized: a streaming log appends rows, and the ones already there keep their render and their open state. */
const EventRow = React.memo(function EventRow({
  event,
  formatTime,
  collapsedDepth,
  copyLabel,
  copiedLabel,
}: EventRowProps) {
  if (event.detail === undefined)
    return (
      <li data-slot="event-log-entry" data-kind={event.kind} className={line}>
        <div className={row}>
          <Cells event={event} formatTime={formatTime} expandable={false} />
        </div>
      </li>
    )
  return (
    <li data-slot="event-log-entry" data-kind={event.kind} className={line}>
      <Collapsible className={line}>
        <CollapsibleTrigger
          className={cn(
            row,
            "group/event cursor-pointer outline-none hover:bg-foreground/4 focus-visible:inset-ring-2 focus-visible:inset-ring-ring",
          )}
        >
          <Cells event={event} formatTime={formatTime} expandable />
        </CollapsibleTrigger>
        <CollapsiblePanel className="col-span-full min-w-0 pt-0.5 pb-2 pl-6">
          <JsonView
            value={event.detail}
            collapsedDepth={collapsedDepth}
            label={event.kind}
            rootLabel={event.kind}
            copyLabel={copyLabel}
            copiedLabel={copiedLabel}
          />
        </CollapsiblePanel>
      </Collapsible>
    </li>
  )
})

function EventLog({
  events,
  emptyLabel = "No events yet",
  label = "Events",
  formatTime = defaultTime,
  collapsedDepth,
  copyLabel,
  copiedLabel,
  className,
  ...props
}: EventLogProps) {
  return (
    <div
      data-slot="event-log"
      className={cn(
        "@container/event-log min-w-0 font-mono text-[11px]",
        className,
      )}
      {...props}
    >
      {events.length === 0 ? (
        <p
          data-slot="event-log-empty"
          className="px-2 py-6 text-center font-sans text-xs text-faint-foreground"
        >
          {emptyLabel}
        </p>
      ) : (
        <ol aria-label={label} className={columns}>
          {events.map((event) => (
            <EventRow
              key={event.id}
              event={event}
              formatTime={formatTime}
              collapsedDepth={collapsedDepth}
              copyLabel={copyLabel}
              copiedLabel={copiedLabel}
            />
          ))}
        </ol>
      )}
    </div>
  )
}

export type { EventLogEntry, EventLogProps, EventLogTone }
export { EventLog }
