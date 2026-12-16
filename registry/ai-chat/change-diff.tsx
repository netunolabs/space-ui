"use client"

import {
  type Icon,
  IconArrowRight,
  IconCalendarTime,
  IconCoin,
  IconPencil,
  IconTargetArrow,
} from "@tabler/icons-react"
import { cn } from "cn"
import type * as React from "react"

import { ChatCard, ChatCardBody } from "./chat-card"
import type { DateInput } from "./chat-format"
import {
  verbFor,
  WorkRow,
  WorkRowPill,
  type WorkRowStatus,
  type WorkVerb,
} from "./work-row"
import {
  hasContent,
  type WorkOpenProps,
  WorkReason,
  type WorkRootAttrs,
  workTitle,
} from "./work-row.helpers"

type ChangeKind = "text" | "budget" | "audience" | "schedule"

const kindIcons: Record<ChangeKind, Icon> = {
  text: IconPencil,
  budget: IconCoin,
  audience: IconTargetArrow,
  schedule: IconCalendarTime,
}

/* A piece of the text: unchanged, removed or added. */
type DiffPart = string | { removed: string } | { added: string }

type ChangeValue = {
  label: string
  from: React.ReactNode
  to: React.ReactNode
  /** After the new value: "a day, starting Thu, Dec 10". */
  note?: React.ReactNode
}

type ChangeDiffStatus = WorkRowStatus | "refused"

type ChangeDiffProps = Omit<WorkRootAttrs, "children"> &
  WorkOpenProps & {
    /** Sets the icon: text, budget, audience or time. */
    kind?: ChangeKind
    icon?: Icon
    /** "Changing the caption of the", "Changed the caption of the", "Change the caption of the". */
    verb: WorkVerb
    object?: React.ReactNode
    /** The object becomes the post pill, with this icon. */
    objectIcon?: Icon
    /** Makes the object a button that opens the side panel: the row is static, without `open`, `defaultOpen` or `onOpenChange`, and the detail goes there. */
    onObjectClick?: () => void
    /** The change on the right: "+2 hashtags", "$1,200 → $1,600/day". Cut before the title. */
    tally?: React.ReactNode
    /** `refused` is the proposal the person declined: faded, with "declined". */
    status?: ChangeDiffStatus
    duration?: number
    startedAt?: DateInput
    now?: DateInput
    /** The text before and after, with the removed and added pieces. */
    text?: { before: DiffPart[]; after: DiffPart[] }
    /** A number: the old one struck through, the arrow and the new one. */
    value?: ChangeValue
    /** Reviewed and changed nothing; a text replaces "No change". */
    unchanged?: boolean | React.ReactNode
    /** The reason for a failure, in the nested row. */
    reason?: React.ReactNode
    /** The full `title` text: "Changed the caption of the Holiday Kit carousel, plus 2 hashtags". */
    title?: string
  }

/* The status words describe the change. */
const changeWords: Partial<Record<ChangeDiffStatus, string>> = {
  error: "failed",
  stopped: "interrupted",
  refused: "declined",
}

const label = "text-xs leading-5 font-medium"

/* The change comes in `del` and `ins` with a word for screen readers; on screen, the strike and underline don't depend on color. */
function DiffText({ parts }: { parts: DiffPart[] }) {
  let offset = 0
  return (
    <p className="text-sm leading-[22px] text-foreground">
      {parts.map((part) => {
        const key = offset
        const content = typeof part === "string" ? part : Object.values(part)[0]
        offset += content.length + 1
        if (typeof part === "string") return <span key={key}>{part}</span>
        if ("removed" in part)
          return (
            <del
              key={key}
              className="rounded-[4px] bg-status-danger/12 px-0.5 text-status-danger-text line-through"
            >
              <span className="sr-only">removed: </span>
              {part.removed}
            </del>
          )
        return (
          <ins
            key={key}
            className="rounded-[4px] bg-status-success/14 px-0.5 text-status-success-text underline decoration-status-success-text/50 underline-offset-[3px]"
          >
            <span className="sr-only">added: </span>
            {part.added}
          </ins>
        )
      })}
    </p>
  )
}

function DiffValue({ value }: { value: ChangeValue }) {
  return (
    <ChatCardBody className="py-2.5">
      <p className={cn(label, "text-muted-foreground")}>{value.label}</p>
      <div className="flex flex-wrap items-center gap-x-2 text-sm leading-[22px] tabular-nums">
        <s className="text-muted-foreground">
          <span className="sr-only">before: </span>
          {value.from}
        </s>
        <IconArrowRight
          aria-hidden="true"
          stroke={1.75}
          className="size-3 shrink-0 text-muted-foreground"
        />
        <b className="font-medium text-foreground">
          <span className="sr-only">after: </span>
          {value.to}
        </b>
        {value.note && (
          <span className="text-xs leading-5 text-faint-foreground">
            {value.note}
          </span>
        )}
      </div>
    </ChatCardBody>
  )
}

type BodyProps = Pick<
  ChangeDiffProps,
  "text" | "value" | "unchanged" | "reason"
>

function Body({ text, value, unchanged, reason }: BodyProps) {
  if (hasContent(reason)) return <WorkReason>{reason}</WorkReason>
  if (unchanged)
    return (
      <p className="rounded-lg bg-surface-recessed px-3 py-2 text-[13px] leading-5 text-muted-foreground">
        {unchanged === true ? "No change" : unchanged}
      </p>
    )
  return (
    <ChatCard className="rounded-lg">
      {text && (
        <>
          <ChatCardBody className="py-2.5">
            <p className={cn(label, "text-muted-foreground")}>Before</p>
            <DiffText parts={text.before} />
          </ChatCardBody>
          <ChatCardBody className="py-2.5">
            <p className={cn(label, "text-foreground")}>After</p>
            <DiffText parts={text.after} />
          </ChatCardBody>
        </>
      )}
      {value && <DiffValue value={value} />}
    </ChatCard>
  )
}

type ObjectProps = Pick<
  ChangeDiffProps,
  "object" | "objectIcon" | "onObjectClick"
>

function ChangeObject({
  object,
  objectIcon: ObjectIcon,
  onObjectClick,
}: ObjectProps) {
  if (onObjectClick)
    return (
      <button
        type="button"
        onClick={onObjectClick}
        className="rounded-xs font-medium text-status-info-text outline-ring hover:underline hover:underline-offset-3 focus-visible:outline-2"
      >
        {object}
      </button>
    )
  if (ObjectIcon)
    return (
      <WorkRowPill>
        <ObjectIcon aria-hidden="true" />
        {object}
      </WorkRowPill>
    )
  return object
}

type LooseReasonProps = Omit<WorkRootAttrs, "children"> & {
  row: React.ReactNode
  reason: React.ReactNode
}

/* A row with a clickable object is static, so the reason for a failure doesn't fit in a panel: it stays in view below. */
function LooseReason({ row, reason, className, ...props }: LooseReasonProps) {
  return (
    <div
      data-slot="change-diff"
      className={cn("min-w-0", className)}
      {...props}
    >
      {row}
      <div className="px-2 pt-0.5 pb-1">
        <WorkReason>{reason}</WorkReason>
      </div>
    </div>
  )
}

/* A change made or proposed (caption, budget, audience, time) as before and after. */
function ChangeDiff({
  kind = "text",
  icon,
  verb,
  object,
  objectIcon,
  onObjectClick,
  tally,
  status = "done",
  duration,
  startedAt,
  now,
  text,
  value,
  unchanged,
  reason,
  title,
  open,
  defaultOpen,
  onOpenChange,
  ...props
}: ChangeDiffProps) {
  const rowStatus = status === "refused" ? "done" : status
  const verbText = verbFor(verb, status === "refused" ? "error" : rowStatus)
  const loose = onObjectClick !== undefined && hasContent(reason)
  const detail =
    !onObjectClick && Boolean(text || value || unchanged || hasContent(reason))
  const word = changeWords[status]
  const plain = workTitle([workTitle([verbText, object]), tally], word, ", ")
  const row = (
    <WorkRow
      icon={icon ?? kindIcons[kind]}
      verb={verbText}
      object={
        hasContent(object) ? (
          <ChangeObject
            object={object}
            objectIcon={objectIcon}
            onObjectClick={onObjectClick}
          />
        ) : undefined
      }
      tally={hasContent(tally) ? tally : undefined}
      status={rowStatus}
      duration={duration}
      startedAt={startedAt}
      now={now}
      statusText={word}
      nested={false}
      title={title ?? plain}
      {...(loose ? {} : { open, defaultOpen, onOpenChange, ...props })}
    >
      {detail ? (
        <Body text={text} value={value} unchanged={unchanged} reason={reason} />
      ) : undefined}
    </WorkRow>
  )
  return loose ? <LooseReason row={row} reason={reason} {...props} /> : row
}

export type {
  ChangeDiffProps,
  ChangeDiffStatus,
  ChangeKind,
  ChangeValue,
  DiffPart,
}
export { ChangeDiff }
