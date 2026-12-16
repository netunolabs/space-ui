"use client"

import {
  type Icon,
  IconCheck,
  IconChevronDown,
  IconCircleCheck,
  IconCircleDashed,
  IconListCheck,
  IconPlayerPause,
  IconSquare,
  IconSquareCheck,
  IconSquareX,
  IconX,
} from "@tabler/icons-react"
import { Collapsible, CollapsibleTrigger } from "@ui-sdk/react/collapsible"
import { cn } from "cn"
import type * as React from "react"

import { ShineText, Spinner } from "./activity-motion"
import { AgentAvatar, type AgentHue } from "./agent-avatar"
import type { DateInput } from "./chat-format"
import {
  WorkRowDuration,
  WorkRowHeader,
  WorkRowIcon,
  WorkRowObject,
  WorkRowPanel,
  WorkRowRoot,
  type WorkRowRootProps,
  WorkRowStatusText,
  WorkRowTitle,
  WorkRowVerb,
} from "./work-row"
import { useWorkOpen } from "./work-row.helpers"

type PlanItemStatus = "pending" | "active" | "done" | "failed"

type PlanItem = {
  id?: string
  text: string
  status: PlanItemStatus
  /** The short header text while the item is in progress. */
  summary?: string
}

/* The state is in the icon's shape and in an sr-only word: color is never the only sign. */
const looks: Record<
  PlanItemStatus,
  { icon: Icon; word: string; row: string; glyph: string }
> = {
  pending: {
    icon: IconSquare,
    word: "pending",
    row: "py-0.5 text-muted-foreground",
    glyph: "text-faint-foreground",
  },
  active: {
    icon: IconSquare,
    word: "in progress",
    row: "bg-background py-1 font-medium text-foreground shadow-control",
    glyph: "text-foreground",
  },
  done: {
    icon: IconSquareCheck,
    word: "done",
    row: "py-0.5 text-faint-foreground",
    glyph: "text-status-success-text",
  },
  failed: {
    icon: IconSquareX,
    word: "failed",
    row: "bg-status-danger/6 py-0.5 text-status-danger-text",
    glyph: "text-status-danger-text",
  },
}

type PlanItemRowProps = Omit<React.ComponentProps<"li">, "children"> & {
  text: string
  status: PlanItemStatus
}

/* A long text truncates and the `title` keeps the whole of it. */
function PlanItemRow({ text, status, className, ...props }: PlanItemRowProps) {
  const look = looks[status]
  const Glyph = look.icon
  return (
    <li
      data-slot="plan-item"
      data-status={status}
      className={cn(
        "flex min-w-0 items-center gap-2 rounded-lg px-2 text-[13px] leading-5",
        look.row,
        className,
      )}
      {...props}
    >
      <Glyph
        aria-hidden="true"
        stroke={1.75}
        className={cn("size-3.5 shrink-0", look.glyph)}
      />
      <ShineText
        active={status === "active"}
        title={text}
        className={cn("min-w-0 truncate", status === "done" && "line-through")}
      >
        {text}
      </ShineText>
      <span className="sr-only">, {look.word}</span>
    </li>
  )
}

type PlanItemListProps = Omit<React.ComponentProps<"ul">, "children"> & {
  items: PlanItem[]
}

function PlanItemList({ items, className, ...props }: PlanItemListProps) {
  return (
    <ul
      data-slot="plan-items"
      className={cn("grid min-w-0 gap-1", className)}
      {...props}
    >
      {items.map((item, index) => (
        <PlanItemRow
          key={item.id ?? `${index}-${item.text}`}
          text={item.text}
          status={item.status}
        />
      ))}
    </ul>
  )
}

function failures(count: number) {
  if (count === 0) return undefined
  return count === 1 ? "1 failed" : `${count} failed`
}

type PlanChecklistProps = Omit<
  WorkRowRootProps,
  "status" | "collapsible" | "children" | "title" | "tone"
> & {
  items: PlanItem[]
  /** `running` shines and shows the active item; `done` dims and shows the count. */
  status?: "running" | "done"
  /** The why of the plan, above the items. */
  explanation?: React.ReactNode
  verb?: { running: string; done: string }
  duration?: number
}

const defaultVerb = {
  running: "Updating the plan",
  done: "Updated the plan",
}

function PlanChecklist({
  items,
  status = "running",
  explanation,
  verb = defaultVerb,
  duration,
  open,
  defaultOpen,
  onOpenChange,
  ...props
}: PlanChecklistProps) {
  const [expanded, setExpanded] = useWorkOpen(status === "running", {
    open,
    defaultOpen,
    onOpenChange,
    mode: "reset",
  })
  const done = items.filter((item) => item.status === "done").length
  const failed = failures(
    items.filter((item) => item.status === "failed").length,
  )
  const active = items.find((item) => item.status === "active")
  const verbText = status === "running" ? verb.running : verb.done
  const object =
    status === "running" && active
      ? (active.summary ?? active.text)
      : `${done} of ${items.length} done`
  const title = [`${verbText}: ${object}`, failed].filter(Boolean).join(", ")
  return (
    <WorkRowRoot
      status={status}
      collapsible
      open={expanded}
      onOpenChange={setExpanded}
      {...props}
    >
      <WorkRowHeader>
        <WorkRowIcon icon={IconListCheck} />
        <WorkRowTitle title={title}>
          <WorkRowVerb>{verbText}</WorkRowVerb>{" "}
          <span aria-hidden="true" className="text-(--wr-meta)">
            ·
          </span>{" "}
          <WorkRowObject>{object}</WorkRowObject>
        </WorkRowTitle>
        <WorkRowDuration seconds={duration} />
        {failed && (
          <WorkRowStatusText tone="danger">{failed}</WorkRowStatusText>
        )}
      </WorkRowHeader>
      <WorkRowPanel className="grid gap-2">
        {explanation && (
          <p className="text-[13px] leading-5 text-muted-foreground">
            {explanation}
          </p>
        )}
        <PlanItemList items={items} />
      </WorkRowPanel>
    </WorkRowRoot>
  )
}

type PlanTaskStatus = "queued" | "running" | "done" | "failed" | "paused"

type PlanTask = {
  id?: string
  agent: { name: string; hue: AgentHue }
  /** What the agent does: "writing 4 captions", "review the ads". */
  text: string
  status: PlanTaskStatus
  duration?: number
  startedAt?: DateInput
}

type PlanPhase = { id?: string; title: string; tasks: PlanTask[] }

/* Without a `label`, the state comes as an icon and an sr-only word next to the duration. */
const taskMarks: Record<
  PlanTaskStatus,
  { icon?: Icon; tone: string; word: string; label?: string }
> = {
  queued: {
    icon: IconCircleDashed,
    tone: "text-faint-foreground",
    word: "queued",
    label: "queued",
  },
  running: { tone: "text-faint-foreground", word: "in progress" },
  done: { icon: IconCheck, tone: "text-faint-foreground", word: "done" },
  failed: { icon: IconX, tone: "text-status-danger-text", word: "failed" },
  paused: {
    icon: IconPlayerPause,
    tone: "text-faint-foreground",
    word: "stopped",
    label: "stopped",
  },
}

function TaskMark({ status }: { status: PlanTaskStatus }) {
  const mark = taskMarks[status]
  const className = cn("size-3.5 shrink-0", mark.tone)
  if (!mark.icon) return <Spinner className={className} />
  const Glyph = mark.icon
  return <Glyph aria-hidden="true" stroke={1.75} className={className} />
}

function PlanTaskLine({ task, now }: { task: PlanTask; now?: DateInput }) {
  const mark = taskMarks[task.status]
  return (
    <li
      data-slot="plan-task"
      data-status={task.status}
      className="flex min-h-7 min-w-0 items-center gap-2 px-1 text-[13px] leading-5 text-muted-foreground"
    >
      <AgentAvatar hue={task.agent.hue} size={14} />
      <span
        title={`${task.agent.name} ${task.text}`}
        className={cn(
          "min-w-0 flex-1 truncate",
          task.status === "failed" && "text-status-danger-text",
        )}
      >
        <b className="font-medium text-foreground">{task.agent.name}</b>{" "}
        <ShineText active={task.status === "running"}>{task.text}</ShineText>
      </span>
      <TaskMark status={task.status} />
      {mark.label ? (
        <span className="shrink-0 text-xs text-faint-foreground">
          {mark.label}
        </span>
      ) : (
        <>
          <WorkRowDuration
            seconds={task.duration}
            startedAt={task.status === "running" ? task.startedAt : undefined}
            now={now}
            className="text-xs text-faint-foreground"
          />
          <span className="sr-only">, {mark.word}</span>
        </>
      )}
    </li>
  )
}

const doneCount = (tasks: PlanTask[]) =>
  tasks.filter((task) => task.status === "done").length

/* The phase with someone working or with the failure opens by itself and closes when it ends. */
function PlanPhaseGroup({ phase, now }: { phase: PlanPhase; now?: DateInput }) {
  const done = doneCount(phase.tasks)
  const total = phase.tasks.length
  const complete = total > 0 && done === total
  const live = phase.tasks.some(
    (task) => task.status === "running" || task.status === "failed",
  )
  const [open, setOpen] = useWorkOpen(live, { mode: "reset" })
  return (
    <Collapsible
      open={open}
      onOpenChange={(next) => setOpen(next)}
      render={(part) => <div {...part} data-slot="plan-phase" />}
      className="min-w-0"
    >
      <CollapsibleTrigger
        render={<button type="button" data-slot="plan-phase-trigger" />}
        className="group/phase inline-flex h-6 items-center gap-1.5 rounded-md px-1 text-xs leading-5 font-medium text-foreground outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ring"
      >
        {phase.title}
        <span
          aria-hidden="true"
          className="font-normal text-faint-foreground tabular-nums"
        >
          {done}/{total}
        </span>
        <span className="sr-only">
          , {done} of {total}
          {complete ? ", done" : ""}
        </span>
        {complete && (
          <IconCircleCheck
            aria-hidden="true"
            stroke={1.75}
            className="size-3.5 text-status-success-text"
          />
        )}
        <IconChevronDown
          aria-hidden="true"
          stroke={1.75}
          className="size-3 -rotate-90 text-faint-foreground transition-[rotate] duration-150 group-data-open/phase:rotate-0 reduced-motion:transition-none"
        />
      </CollapsibleTrigger>
      <WorkRowPanel className="p-0">
        <ul className="grid">
          {phase.tasks.map((task, index) => (
            <PlanTaskLine
              key={task.id ?? `${index}-${task.agent.name}-${task.text}`}
              task={task}
              now={now}
            />
          ))}
        </ul>
      </WorkRowPanel>
    </Collapsible>
  )
}

type PlanPhasesProps = {
  phases: PlanPhase[]
  now?: DateInput
  className?: string
}

function PlanPhases({ phases, now, className }: PlanPhasesProps) {
  return (
    <div data-slot="plan-phases" className={cn("grid gap-1", className)}>
      {phases.map((phase, index) => (
        <PlanPhaseGroup
          key={phase.id ?? `${index}-${phase.title}`}
          phase={phase}
          now={now}
        />
      ))}
    </div>
  )
}

export type {
  PlanChecklistProps,
  PlanItem,
  PlanItemListProps,
  PlanItemRowProps,
  PlanItemStatus,
  PlanPhase,
  PlanPhasesProps,
  PlanTask,
  PlanTaskStatus,
}
export { doneCount, PlanChecklist, PlanItemList, PlanItemRow, PlanPhases }
