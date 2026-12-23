"use client"

import {
  type Icon,
  IconAlertTriangle,
  IconCalendarTime,
  IconCheck,
  IconClock,
  IconPlayerPause,
  IconX,
} from "@tabler/icons-react"
import { cva } from "class-variance-authority"
import { cn } from "cn"
import type * as React from "react"

import { useKitText } from "@/components/ui/kit-text"

import type { DateInput } from "./chat-format"
import { chatTimeText } from "./chat-time.text"
import { StatusDot, type StatusTone } from "./status-dot"
import { statusLabelText } from "./status-label.text"

type PublishStatus =
  | "draft"
  | "queued"
  | "pending-approval"
  | "approved"
  | "scheduled"
  | "published"
  | "live"
  | "paused"
  | "failed"
  | "needs-you"

/* `dot` is the 6px dot; `pulse`, the dot that pulses while something is live. */
type StatusMark = Icon | "dot" | "pulse" | null

const presets: Record<PublishStatus, { tone: StatusTone; mark: StatusMark }> = {
  draft: { tone: "neutral", mark: "dot" },
  queued: { tone: "neutral", mark: IconClock },
  "pending-approval": {
    tone: "warning",
    mark: IconClock,
  },
  approved: { tone: "success", mark: IconCheck },
  scheduled: { tone: "info", mark: IconCalendarTime },
  published: { tone: "success", mark: IconCheck },
  live: { tone: "success", mark: "pulse" },
  paused: { tone: "neutral", mark: IconPlayerPause },
  failed: { tone: "danger", mark: IconAlertTriangle },
  "needs-you": { tone: "warning", mark: "dot" },
}

/* The word is always there: color is never the only sign. */
const statusLabelVariants = cva(
  "inline-flex h-5 max-w-60 shrink-0 items-center gap-1 overflow-hidden rounded-sm px-1.5 text-[0.6875rem] leading-5 font-medium tracking-normal whitespace-nowrap [&>svg]:size-3 [&>svg]:shrink-0",
  {
    variants: {
      tone: {
        neutral: "bg-surface-recessed text-muted-foreground",
        info: "bg-status-info/12 text-status-info-text",
        success: "bg-status-success/12 text-status-success-text",
        warning: "bg-status-warning/14 text-status-warning-text",
        danger: "bg-status-danger/10 text-status-danger-text",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
)

const BOLD_MARKS = new Set<StatusMark>([IconCheck, IconX])

type StatusLabelProps = React.ComponentProps<"span"> & {
  /** A state of a post, ad or task: sets the tone, the mark and the word. */
  status?: PublishStatus
  tone?: StatusTone
  mark?: StatusMark
  /** Adds the day and time to the preset word: "Scheduled · Fri, Dec 11, 18:00". */
  at?: DateInput
  timeZone?: string
}

function usePresetText({
  status,
  at,
  timeZone,
}: Pick<StatusLabelProps, "status" | "at" | "timeZone">) {
  const words = useKitText(statusLabelText)
  const { dayTime } = useKitText(chatTimeText)
  if (!status || at === undefined) return status && words[status]
  const when = dayTime(at, { timeZone })
  return when ? `${words[status]} · ${when}` : words[status]
}

function plainText(node: React.ReactNode): string | undefined {
  if (node === null || node === undefined || typeof node === "boolean")
    return ""
  if (typeof node !== "object") return String(node)
  if (!Array.isArray(node)) return undefined
  const parts = node.map(plainText)
  return parts.every((part) => part !== undefined) ? parts.join("") : undefined
}

function Mark({ mark, tone }: { mark: StatusMark; tone: StatusTone }) {
  if (!mark) return null
  if (mark === "dot" || mark === "pulse")
    return (
      <StatusDot tone={tone} pulse={mark === "pulse"} className="size-1.5" />
    )
  const Glyph = mark
  return <Glyph aria-hidden="true" stroke={BOLD_MARKS.has(mark) ? 2 : 1.75} />
}

function StatusLabel({
  status,
  tone,
  mark,
  at,
  timeZone,
  className,
  children,
  title,
  ...props
}: StatusLabelProps) {
  const word = usePresetText({ status, at, timeZone })
  const preset = status ? presets[status] : undefined
  const resolvedTone = tone ?? preset?.tone ?? "neutral"
  const resolvedMark = mark === undefined ? (preset?.mark ?? null) : mark
  const content = children ?? word
  return (
    <span
      data-slot="status-label"
      data-status={status}
      data-tone={resolvedTone}
      title={title ?? (plainText(content) || undefined)}
      className={cn(statusLabelVariants({ tone: resolvedTone }), className)}
      {...props}
    >
      <Mark mark={resolvedMark} tone={resolvedTone} />
      <span className="min-w-0 truncate">{content}</span>
    </span>
  )
}

export type { PublishStatus, StatusLabelProps, StatusMark }
export { StatusLabel, statusLabelText }
