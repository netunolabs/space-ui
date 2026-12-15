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
  /** O texto curto do cabeçalho enquanto o item está em andamento. */
  summary?: string
}

/* O estado está na forma do ícone e numa palavra em sr-only: a cor nunca é o único sinal. */
const looks: Record<
  PlanItemStatus,
  { icon: Icon; word: string; row: string; glyph: string }
> = {
  pending: {
    icon: IconSquare,
    word: "pendente",
    row: "py-0.5 text-muted-foreground",
    glyph: "text-faint-foreground",
  },
  active: {
    icon: IconSquare,
    word: "em andamento",
    row: "bg-background py-1 font-medium text-foreground shadow-control",
    glyph: "text-foreground",
  },
  done: {
    icon: IconSquareCheck,
    word: "feito",
    row: "py-0.5 text-faint-foreground",
    glyph: "text-status-success-text",
  },
  failed: {
    icon: IconSquareX,
    word: "falhou",
    row: "bg-status-danger/6 py-0.5 text-status-danger-text",
    glyph: "text-status-danger-text",
  },
}

type PlanItemRowProps = Omit<React.ComponentProps<"li">, "children"> & {
  text: string
  status: PlanItemStatus
}

/* O texto longo trunca e o `title` guarda o inteiro. */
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
  return count === 1 ? "1 falhou" : `${count} falharam`
}

type PlanChecklistProps = Omit<
  WorkRowRootProps,
  "status" | "collapsible" | "children" | "title" | "tone"
> & {
  items: PlanItem[]
  /** `running` brilha e mostra o item ativo; `done` apaga e mostra a contagem. */
  status?: "running" | "done"
  /** O porquê do plano, acima dos itens. */
  explanation?: React.ReactNode
  verb?: { running: string; done: string }
  duration?: number
}

const defaultVerb = {
  running: "Atualizando o plano",
  done: "Atualizou o plano",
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
      : `${done} de ${items.length} feitos`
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
  /** O que o agente faz: "escrevendo 4 legendas", "revisar os anúncios". */
  text: string
  status: PlanTaskStatus
  duration?: number
  startedAt?: DateInput
}

type PlanPhase = { id?: string; title: string; tasks: PlanTask[] }

/* Sem `label`, o estado vem num ícone e numa palavra em sr-only ao lado da duração. */
const taskMarks: Record<
  PlanTaskStatus,
  { icon?: Icon; tone: string; word: string; label?: string }
> = {
  queued: {
    icon: IconCircleDashed,
    tone: "text-faint-foreground",
    word: "na fila",
    label: "na fila",
  },
  running: { tone: "text-faint-foreground", word: "em andamento" },
  done: { icon: IconCheck, tone: "text-faint-foreground", word: "feito" },
  failed: { icon: IconX, tone: "text-status-danger-text", word: "falhou" },
  paused: {
    icon: IconPlayerPause,
    tone: "text-faint-foreground",
    word: "parado",
    label: "parado",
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

/* A fase com alguém trabalhando ou com a falha abre sozinha e fecha quando termina. */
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
          , {done} de {total}
          {complete ? ", concluída" : ""}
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
