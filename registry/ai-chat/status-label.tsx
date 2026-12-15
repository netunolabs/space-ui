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

import { type DateInput, formatDayTime } from "./chat-format"
import { StatusDot, type StatusTone } from "./status-dot"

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

/* `dot` é o ponto de 6px; `pulse`, o ponto que pulsa enquanto algo está no ar. */
type StatusMark = Icon | "dot" | "pulse" | null

const presets: Record<
  PublishStatus,
  { tone: StatusTone; mark: StatusMark; text: string }
> = {
  draft: { tone: "neutral", mark: "dot", text: "Rascunho" },
  queued: { tone: "neutral", mark: IconClock, text: "Na fila" },
  "pending-approval": {
    tone: "warning",
    mark: IconClock,
    text: "Aguardando aprovação",
  },
  approved: { tone: "success", mark: IconCheck, text: "Aprovado" },
  scheduled: { tone: "info", mark: IconCalendarTime, text: "Agendado" },
  published: { tone: "success", mark: IconCheck, text: "Publicado" },
  live: { tone: "success", mark: "pulse", text: "Em veiculação" },
  paused: { tone: "neutral", mark: IconPlayerPause, text: "Pausado" },
  failed: { tone: "danger", mark: IconAlertTriangle, text: "Falhou" },
  "needs-you": { tone: "warning", mark: "dot", text: "Precisa de você" },
}

/* A palavra está sempre lá: a cor nunca é o único sinal. */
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
  /** Um estado de post, anúncio ou tarefa: dá o tom, a marca e a palavra. */
  status?: PublishStatus
  tone?: StatusTone
  mark?: StatusMark
  /** Junta o dia e a hora à palavra do preset: "Agendado · sex, 11 dez, 18:00". */
  at?: DateInput
  timeZone?: string
}

function presetText(
  preset: { text: string } | undefined,
  at: DateInput | undefined,
  timeZone: string | undefined,
) {
  if (!preset || at === undefined) return preset?.text
  const when = formatDayTime(at, { timeZone })
  return when ? `${preset.text} · ${when}` : preset.text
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
  const preset = status ? presets[status] : undefined
  const resolvedTone = tone ?? preset?.tone ?? "neutral"
  const resolvedMark = mark === undefined ? (preset?.mark ?? null) : mark
  const content = children ?? presetText(preset, at, timeZone)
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
export { StatusLabel }
