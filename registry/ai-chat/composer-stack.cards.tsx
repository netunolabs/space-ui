"use client"

import {
  IconAlertTriangle,
  IconCircleCheck,
  IconCircleDashed,
  IconListCheck,
  IconX,
} from "@tabler/icons-react"
import * as React from "react"

import { Spinner } from "./activity-motion"
import { useOverflow } from "./chat-hooks"
import { StackCard, type StackCardProps } from "./composer-stack"
import { IconAction } from "./icon-action"
import { IconBox } from "./icon-box"

type StackTask = {
  id: string
  label: string
  status: "running" | "pending" | "done"
}

const taskLook = {
  running: { word: "em andamento", rank: 0 },
  pending: { word: "pendente", rank: 1 },
  done: { word: "feita", rank: 2 },
} as const

function TaskGlyph({ status }: { status: StackTask["status"] }) {
  if (status === "running")
    return (
      <IconBox tone="inherit" className="mt-[3px] text-status-info">
        <Spinner />
      </IconBox>
    )
  return status === "done" ? (
    <IconBox
      icon={IconCircleCheck}
      tone="inherit"
      className="mt-[3px] text-status-success"
    />
  ) : (
    <IconBox icon={IconCircleDashed} tone="faint" className="mt-[3px]" />
  )
}

type TasksCardProps = Omit<
  StackCardProps,
  "title" | "summary" | "icon" | "children"
> & {
  tasks: StackTask[]
}

/* Só vira região com foco quando rola: uma lista que cabe não ganha parada de Tab. */
function TaskList({ tasks }: { tasks: StackTask[] }) {
  const [box, setBox] = React.useState<HTMLDivElement | null>(null)
  const overflows = useOverflow(box, "y")
  return (
    <div
      ref={setBox}
      {...(overflows && {
        role: "region",
        "aria-label": "Lista de tarefas",
        tabIndex: 0,
      })}
      className="max-h-40 overflow-auto outline-ring focus-visible:-outline-offset-2 focus-visible:outline-2"
    >
      <ul className="pt-1.5 pb-1">
        {tasks.map((task) => (
          <li
            key={task.id}
            data-status={task.status}
            className="flex items-start gap-2 px-3 py-[3px] text-[0.8125rem] leading-5 font-medium data-[status=done]:text-faint-foreground"
          >
            <TaskGlyph status={task.status} />
            <span className="min-w-0">{task.label}</span>
            <span className="sr-only">, {taskLook[task.status].word}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* Em andamento primeiro, depois as pendentes, e as feitas por último. */
function TasksCard({ tasks, ...props }: TasksCardProps) {
  const done = tasks.filter((task) => task.status === "done").length
  const sorted = [...tasks].sort(
    (a, b) => taskLook[a.status].rank - taskLook[b.status].rank,
  )
  return (
    <StackCard
      icon={IconListCheck}
      shine={tasks.some((task) => task.status === "running")}
      title="Tarefas"
      summary={`· ${done}/${tasks.length} concluídas`}
      collapseLabel="Recolher tarefas"
      {...props}
    >
      <TaskList tasks={sorted} />
    </StackCard>
  )
}

type PlanModeCardProps = Omit<StackCardProps, "label" | "title" | "icon"> & {
  label?: string
  onExit?: () => void
}

function PlanModeCard({
  label = "Modo planejamento",
  summary = "Propõe o plano e espera o seu ok antes de agir",
  onExit,
  ...props
}: PlanModeCardProps) {
  return (
    <StackCard
      label={label}
      icon={IconListCheck}
      title="Modo planejamento"
      summary={summary}
      action={
        onExit && (
          <IconAction
            label="Sair do modo planejamento"
            icon={IconX}
            iconClassName="size-3.5"
            className="h-auto w-9 shrink-0 self-stretch rounded-none border-l border-border focus-visible:ring-2 focus-visible:ring-offset-0 focus-visible:ring-inset"
            onClick={onExit}
          />
        )
      }
      {...props}
    />
  )
}

type ModelFallbackCardProps = Omit<
  StackCardProps,
  "label" | "title" | "icon"
> & {
  /** O modelo pedido e o que respondeu: "Opus 5.5" e "Sonnet 4.6". */
  from: string
  to: string
  onDismiss?: () => void
}

function ModelFallbackCard({
  from,
  to,
  summary,
  onDismiss,
  ...props
}: ModelFallbackCardProps) {
  return (
    <StackCard
      role="status"
      label="Modelo trocado"
      icon={IconAlertTriangle}
      iconTone="warning"
      title="Modelo trocado"
      summary={
        summary ??
        `O ${from} está sobrecarregado, então usei o ${to} neste pedido`
      }
      action={
        onDismiss && (
          <IconAction
            size="xs"
            label="Dispensar"
            icon={IconX}
            iconClassName="size-3.5"
            className="mr-1.5 shrink-0 self-center"
            onClick={onDismiss}
          />
        )
      }
      {...props}
    />
  )
}

export type {
  ModelFallbackCardProps,
  PlanModeCardProps,
  StackTask,
  TasksCardProps,
}
export { ModelFallbackCard, PlanModeCard, TasksCard }
