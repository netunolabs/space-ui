"use client"

import { IconChevronDown, IconListDetails } from "@tabler/icons-react"
import { Collapsible, CollapsibleTrigger } from "@ui-sdk/react/collapsible"
import { cn } from "cn"
import type * as React from "react"

import { pausable, useMotionPause } from "./activity-motion"
import { ChatCard } from "./chat-card"
import { type DateInput, formatCount } from "./chat-format"
import { DetailBox } from "./detail-box"
import { IconBox } from "./icon-box"
import {
  doneCount,
  type PlanPhase,
  PlanPhases,
  type PlanTask,
} from "./plan-checklist"
import type { StatusTone } from "./status-dot"
import { StatusLabel } from "./status-label"
import {
  useStatusWord,
  verbFor,
  WorkRowDuration,
  WorkRowHeader,
  WorkRowIcon,
  WorkRowObject,
  WorkRowPanel,
  WorkRowRoot,
  type WorkRowRootProps,
  type WorkRowStatus,
  WorkRowStatusText,
  WorkRowTitle,
  WorkRowVerb,
  type WorkVerb,
} from "./work-row"
import { useWorkOpen, type WorkOpenProps } from "./work-row.helpers"

type FlowStatus = "queued" | "running" | "done" | "failed" | "stopped"

type Segment = "done" | "active" | "failed" | "stopped" | "upcoming"

function segmentOf(phase: PlanPhase, status: FlowStatus): Segment {
  const states = phase.tasks.map((task) => task.status)
  if (states.includes("failed")) return "failed"
  if (states.length > 0 && states.every((state) => state === "done"))
    return "done"
  if (states.includes("running")) return "active"
  const started = states.some((state) => state === "done" || state === "paused")
  return status === "stopped" && started ? "stopped" : "upcoming"
}

const segmentTones: Record<Segment, string> = {
  done: "bg-status-success/60",
  active: cn(
    "animate-pulse bg-foreground reduced-motion:animate-none",
    pausable,
  ),
  failed: "bg-status-danger",
  stopped: "bg-faint-foreground",
  upcoming: "bg-accent",
}

/* One segment per phase; decorative, because the card's label says which step it is on. */
function FlowStrip({
  phases,
  status,
}: {
  phases: PlanPhase[]
  status: FlowStatus
}) {
  const [ref, paused] = useMotionPause<HTMLSpanElement>(status === "running")
  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-slot="flow-strip"
      data-paused={paused}
      className="flex w-16 shrink-0 gap-1"
    >
      {phases.map((phase, index) => {
        const segment = segmentOf(phase, status)
        return (
          <span
            key={phase.id ?? `${index}-${phase.title}`}
            data-state={segment}
            className={cn("h-[3px] flex-1 rounded-full", segmentTones[segment])}
          />
        )
      })}
    </span>
  )
}

const finals: Partial<Record<FlowStatus, { tone: StatusTone; text: string }>> =
  {
    queued: { tone: "neutral", text: "Queued" },
    done: { tone: "success", text: "Done" },
    failed: { tone: "danger", text: "Failed" },
    stopped: { tone: "neutral", text: "Canceled" },
  }

function tally(phases: PlanPhase[]) {
  const tasks = phases.flatMap((phase) => phase.tasks)
  const done = doneCount(tasks)
  const failedAt = tasks.findIndex((task) => task.status === "failed") + 1
  return { total: tasks.length, done, failedAt: failedAt || done + 1 }
}

const stalled = (phase: PlanPhase) =>
  phase.tasks.some(
    (task) => task.status === "failed" || task.status === "paused",
  )

function progressText(status: FlowStatus, phases: PlanPhase[]) {
  const { total, done, failedAt } = tally(phases)
  if (status === "done") return `done, ${total} of ${total} steps`
  if (status === "failed") return `failed at step ${failedAt} of ${total}`
  if (status === "stopped") return `canceled at step ${done + 1} of ${total}`
  if (status === "queued")
    return `queued, ${formatCount(total, "step", "steps")}`
  return `${done} of ${total} steps`
}

type FlowData = {
  /** The workflow name: "Serum C launch". */
  name: string
  status?: FlowStatus
  phases: PlanPhase[]
  duration?: number
  startedAt?: DateInput
  now?: DateInput
}

type FlowHeadProps = { flow: FlowData & { status: FlowStatus }; more: number }

function FlowHead({ flow, more }: FlowHeadProps) {
  const { name, status, phases, duration, startedAt, now } = flow
  const { total, done } = tally(phases)
  const final = finals[status]
  return (
    <span className="flex min-w-0 flex-1 items-center gap-2">
      <IconBox icon={IconListDetails} />
      <span className="min-w-0 truncate font-medium">{name}</span>
      <span className="shrink-0 text-[11px] leading-4 text-faint-foreground tabular-nums">
        {done}/{total}
      </span>
      {more > 0 && (
        <span className="inline-grid h-[18px] shrink-0 place-items-center rounded-md bg-accent px-[5px] text-[11px] font-medium text-muted-foreground tabular-nums">
          +{formatCount(more, "workflow", "workflows")}
        </span>
      )}
      <span className="flex-1" />
      {final && (
        <StatusLabel tone={final.tone} mark={null}>
          {final.text}
        </StatusLabel>
      )}
      <WorkRowDuration
        seconds={duration}
        startedAt={status === "running" ? startedAt : undefined}
        now={now}
        className="text-xs leading-5 text-muted-foreground"
      />
      <FlowStrip phases={phases} status={status} />
    </span>
  )
}

type MultiAgentFlowCardProps = Omit<React.ComponentProps<"div">, "children"> &
  FlowData &
  WorkOpenProps & {
    /** How many other workflows are behind this one in the stack. */
    more?: number
    /** The card's name for the screen reader; the stack puts the count here. */
    label?: string
    /** In the stack, the card becomes the button that shows all workflows. */
    onShowAll?: () => void
  }

const headClass =
  "flex h-9 w-full min-w-0 items-center gap-2 rounded-xl pr-2.5 pl-3 text-left text-[13px] leading-5 font-normal"

const headRing =
  "outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ring"

function StaticHead({
  onPress,
  children,
}: {
  onPress?: () => void
  children: React.ReactNode
}) {
  if (!onPress) return <div className={headClass}>{children}</div>
  return (
    <button type="button" onClick={onPress} className={cn(headClass, headRing)}>
      {children}
    </button>
  )
}

const flowSummary = ({ name, status = "running", phases }: FlowData) =>
  `${name}, ${progressText(status, phases)}`

/* The card above the composer. While running, it opens the phases; on failure, only the phase that got stuck. */
function MultiAgentFlowCard({
  name,
  status = "running",
  phases,
  duration,
  startedAt,
  now,
  more = 0,
  label,
  onShowAll,
  open,
  defaultOpen,
  onOpenChange,
  className,
  ...props
}: MultiAgentFlowCardProps) {
  const [expanded, setExpanded] = useWorkOpen(status === "failed", {
    open,
    defaultOpen,
    onOpenChange,
    mode: "stay",
  })
  const flow = { name, status, phases, duration, startedAt, now }
  const head = (
    <>
      <span className="sr-only">
        {label ?? `Workflow: ${flowSummary(flow)}`}
      </span>
      <span aria-hidden="true" className="flex min-w-0 flex-1">
        <FlowHead flow={flow} more={more} />
      </span>
    </>
  )
  const expandable =
    more === 0 &&
    phases.length > 0 &&
    (status === "running" || status === "failed")
  const stuck = status === "failed" ? phases.filter(stalled) : []
  return (
    <ChatCard
      variant="raised"
      data-slot="multi-agent-flow-card"
      data-status={status}
      className={cn("relative z-[1]", className)}
      {...props}
    >
      {expandable ? (
        <Collapsible open={expanded} onOpenChange={(next) => setExpanded(next)}>
          <CollapsibleTrigger
            render={
              <button type="button" data-slot="multi-agent-flow-trigger" />
            }
            className={cn(headClass, headRing, "group/flow")}
          >
            {head}
            <IconChevronDown
              aria-hidden="true"
              stroke={1.75}
              className="size-3 shrink-0 -rotate-90 text-faint-foreground transition-[rotate] duration-150 group-data-open/flow:rotate-0 reduced-motion:transition-none"
            />
          </CollapsibleTrigger>
          <WorkRowPanel className="px-2 pt-0 pb-2">
            <PlanPhases phases={stuck.length > 0 ? stuck : phases} now={now} />
          </WorkRowPanel>
        </Collapsible>
      ) : (
        <StaticHead onPress={more > 0 ? onShowAll : undefined}>
          {head}
        </StaticHead>
      )}
    </ChatCard>
  )
}

type MultiAgentFlowStackProps = Omit<
  React.ComponentProps<"div">,
  "children"
> & {
  flows: MultiAgentFlowCardProps[]
  /** The way to the workflows behind: opens the list with all of them. */
  onShowAll?: () => void
}

const peek =
  "pointer-events-none absolute h-6 rounded-t-xl bg-surface-raised ring-1 ring-border"

/* Two or more: the first in front, static and with the count, and two edges behind. */
function MultiAgentFlowStack({
  flows,
  onShowAll,
  className,
  ...props
}: MultiAgentFlowStackProps) {
  const [front, ...rest] = flows
  if (!front) return null
  const stacked = rest.length > 0
  const running = flows.filter(
    (flow) => (flow.status ?? "running") === "running",
  )
  const count = formatCount(flows.length, "workflow", "workflows")
  const lead = running.length === flows.length ? `${count} running` : count
  return (
    <div
      data-slot="multi-agent-flow-stack"
      className={cn("relative min-w-0", stacked && "pt-2.5", className)}
      {...props}
    >
      {stacked && (
        <>
          <span aria-hidden="true" className={cn(peek, "inset-x-6 top-0")} />
          <span
            aria-hidden="true"
            className={cn(peek, "inset-x-3 top-[5px]")}
          />
        </>
      )}
      <MultiAgentFlowCard
        {...front}
        more={rest.length}
        label={stacked ? `${lead}. In front: ${flowSummary(front)}` : undefined}
        onShowAll={onShowAll}
      />
    </div>
  )
}

type FlowVerb = WorkVerb

const defaultVerb = {
  running: "Running the workflow",
  done: "Ran the workflow",
  failed: "Run the workflow",
}

const rowStatus: Record<FlowStatus, WorkRowStatus> = {
  queued: "done",
  running: "running",
  done: "done",
  failed: "error",
  stopped: "stopped",
}

type MultiAgentFlowProps = Omit<
  WorkRowRootProps,
  "status" | "collapsible" | "children" | "title" | "tone"
> &
  FlowData & { verb?: FlowVerb }

/* The row in the conversation: opens by itself while running, with the phases in the nested row. */
function MultiAgentFlow({
  name,
  verb = defaultVerb,
  status = "running",
  phases,
  duration,
  startedAt,
  now,
  open,
  defaultOpen,
  onOpenChange,
  ...props
}: MultiAgentFlowProps) {
  const [expanded, setExpanded] = useWorkOpen(status === "running", {
    open,
    defaultOpen,
    onOpenChange,
    mode: "stay",
  })
  const { total, done } = tally(phases)
  const queued = status === "queued"
  const verbText = queued ? "Queued:" : verbFor(verb, rowStatus[status])
  const summary = queued
    ? formatCount(total, "step", "steps")
    : progressText(status, phases)
  const word = useStatusWord(rowStatus[status])
  return (
    <WorkRowRoot
      status={rowStatus[status]}
      tone={queued ? "live" : undefined}
      collapsible
      open={expanded}
      onOpenChange={setExpanded}
      {...props}
    >
      <WorkRowHeader>
        <WorkRowIcon icon={IconListDetails} />
        <WorkRowTitle title={`${verbText} ${name}, ${summary}`}>
          <WorkRowVerb>{verbText}</WorkRowVerb>{" "}
          <WorkRowObject>{name}</WorkRowObject>
        </WorkRowTitle>
        <span
          aria-hidden="true"
          className="shrink-0 text-(--wr-meta) tabular-nums"
        >
          ({done}/{total} steps)
        </span>
        <span className="sr-only">
          , {done} of {total} steps
        </span>
        <WorkRowDuration
          seconds={duration}
          startedAt={status === "running" ? startedAt : undefined}
          now={now}
        />
        {word && (
          <WorkRowStatusText tone={status === "failed" ? "danger" : "neutral"}>
            {word}
          </WorkRowStatusText>
        )}
      </WorkRowHeader>
      <WorkRowPanel>
        <DetailBox size="delegation" nested label={`Phases of ${name}`}>
          <PlanPhases phases={phases} now={now} className="pt-0.5" />
        </DetailBox>
      </WorkRowPanel>
    </WorkRowRoot>
  )
}

type FlowPhase = PlanPhase
type FlowTask = PlanTask

export type {
  FlowPhase,
  FlowStatus,
  FlowTask,
  FlowVerb,
  MultiAgentFlowCardProps,
  MultiAgentFlowProps,
  MultiAgentFlowStackProps,
}
export { MultiAgentFlow, MultiAgentFlowCard, MultiAgentFlowStack }
