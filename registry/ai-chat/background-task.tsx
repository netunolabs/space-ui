"use client"

import {
  type Icon,
  IconCircleCheck,
  IconCircleX,
  IconClock,
  IconPlayerStop,
} from "@tabler/icons-react"
import {
  Progress,
  ProgressIndicator,
  ProgressTrack,
} from "@ui-sdk/react/progress"
import { cn } from "cn"
import * as React from "react"

import {
  NotifyBell,
  type NotifyProps,
  ReceiptLine,
  ReceiptLink,
  ReceiptMeta,
  ReceiptTextButton,
} from "./action-receipt"
import { pausable, Spinner, useMotionPause } from "./activity-motion"
import { AgentAvatar, type AgentHue } from "./agent-avatar"
import { useAnnouncer } from "./announcer"
import { ChatCard } from "./chat-card"
import type { DateInput } from "./chat-format"
import { useChange, useMergedRef } from "./chat-hooks"
import { IconBox, type IconBoxTone } from "./icon-box"
import {
  WorkRowDuration,
  WorkRowHeader,
  WorkRowIcon,
  WorkRowObject,
  WorkRowRoot,
  type WorkRowStatus,
  WorkRowStatusText,
  WorkRowTitle,
  type WorkRowTone,
  WorkRowVerb,
} from "./work-row"
import { useKeepFocus } from "./work-row.helpers"

type BackgroundTaskStatus =
  | "queued"
  | "running"
  | "waiting"
  | "ready"
  | "cancelled"
  | "failed"

/* Só a cancelada apaga; a pronta tem força total, porque é o resultado. */
const looks: Record<
  BackgroundTaskStatus,
  {
    icon?: Icon
    iconTone: IconBoxTone
    row: WorkRowStatus
    tone: WorkRowTone
    word?: string
  }
> = {
  queued: { icon: IconClock, iconTone: "inherit", row: "done", tone: "live" },
  running: { iconTone: "inherit", row: "running", tone: "live" },
  waiting: { icon: IconClock, iconTone: "inherit", row: "done", tone: "live" },
  ready: {
    icon: IconCircleCheck,
    iconTone: "success",
    row: "done",
    tone: "strong",
  },
  cancelled: {
    icon: IconPlayerStop,
    iconTone: "inherit",
    row: "stopped",
    tone: "finished",
    word: "cancelado",
  },
  failed: {
    icon: IconCircleX,
    iconTone: "danger",
    row: "error",
    tone: "live",
    word: "falhou",
  },
}

type TaskProgress = {
  /** Etapas feitas; sem valor, a barra é indeterminada. */
  value?: number | null
  max?: number
  /** O nome da barra para o leitor de tela. */
  label?: string
}

/* O leitor de tela ouve a etapa ("etapa 2 de 3"), não a porcentagem. */
function TaskBar({ value, max = 1, label }: TaskProgress) {
  const indeterminate = value === undefined || value === null
  const [ref, paused] = useMotionPause<HTMLDivElement>(indeterminate)
  return (
    <div ref={ref} data-paused={paused} className="mr-2 mb-1 ml-7 max-w-70">
      <Progress
        value={indeterminate ? null : value}
        max={max}
        aria-label={label}
        getValueLabel={(current) =>
          current === null ? "em andamento" : `etapa ${current} de ${max}`
        }
      >
        <ProgressTrack className="h-0.5 overflow-hidden rounded-full bg-accent">
          <ProgressIndicator
            className={cn(
              "h-full rounded-full bg-foreground transition-[width] duration-300 ease-out reduced-motion:transition-none",
              "data-indeterminate:w-1/3 data-indeterminate:animate-sweep reduced-motion:data-indeterminate:w-1/2 reduced-motion:data-indeterminate:animate-none",
              pausable,
            )}
          />
        </ProgressTrack>
      </Progress>
    </div>
  )
}

type BackgroundTaskProps = Omit<
  React.ComponentProps<"div">,
  "children" | "title"
> &
  NotifyProps & {
    status?: BackgroundTaskStatus
    /** O verbo no tempo do estado: "Gerando", "Gerar", "Na fila:". */
    verb?: string
    object?: React.ReactNode
    /** O texto do `title` e do anúncio; por padrão, verbo e objeto quando são texto. */
    title?: string
    /** "cerca de 3 min · etapa 2 de 3: legendas", o motivo da falha, as medidas do resultado. */
    meta?: React.ReactNode
    /** As etapas na barra de 2px, só enquanto roda. */
    progress?: TaskProgress
    /** Pronta: a linha inteira vira o link do resultado. */
    href?: string
    /** Um link ao lado, como "Ver agendadas". */
    link?: { href: string; label: string }
    onCancel?: () => void
    cancelLabel?: string
    onRetry?: () => void
    retryLabel?: string
  }

type TaskHeaderProps = Pick<BackgroundTaskProps, "verb" | "object" | "href"> & {
  status: BackgroundTaskStatus
  plain: string
}

/* Pronta, a linha inteira vira o link do resultado. */
function TaskHeader({ status, verb, object, href, plain }: TaskHeaderProps) {
  const look = looks[status]
  const header = (
    <WorkRowHeader>
      {look.icon ? (
        <WorkRowIcon icon={look.icon} tone={look.iconTone} />
      ) : (
        <WorkRowIcon tone="inherit">
          <Spinner />
        </WorkRowIcon>
      )}
      <WorkRowTitle title={plain}>
        {verb && <WorkRowVerb>{verb}</WorkRowVerb>}
        {verb && object ? " " : null}
        {object && <WorkRowObject>{object}</WorkRowObject>}
      </WorkRowTitle>
      {look.word && (
        <WorkRowStatusText tone={status === "failed" ? "danger" : "neutral"}>
          {look.word}
        </WorkRowStatusText>
      )}
    </WorkRowHeader>
  )
  if (status !== "ready" || !href) return header
  return (
    <a
      href={href}
      className="flex min-w-0 rounded-lg outline-ring hover:underline hover:underline-offset-3 focus-visible:outline-2"
    >
      {header}
    </a>
  )
}

type TaskControlsProps = Pick<
  BackgroundTaskProps,
  "status" | "onCancel" | "cancelLabel" | "onRetry" | "retryLabel"
> & { notify: NotifyProps }

function TaskControls({
  status,
  onCancel,
  cancelLabel = "Cancelar",
  onRetry,
  retryLabel = "Tentar de novo",
  notify,
}: TaskControlsProps) {
  const cancellable =
    status === "queued" || status === "running" || status === "waiting"
  return (
    <>
      {status === "running" && (notify.onNotifyChange || notify.notifyMenu) && (
        <NotifyBell {...notify} />
      )}
      {cancellable && onCancel && (
        <ReceiptTextButton intent="stop" onClick={onCancel}>
          {cancelLabel}
        </ReceiptTextButton>
      )}
      {status === "failed" && onRetry && (
        <ReceiptTextButton onClick={onRetry}>{retryLabel}</ReceiptTextButton>
      )}
    </>
  )
}

/* Avisa a troca de `state` (a tarefa pronta, a cancelada), nunca a montagem. */
function useChangeAnnouncement(state: string, text: string) {
  const { announce, region } = useAnnouncer()
  useChange(state, () => announce(text))
  return region
}

/* Leva minutos ou dias. Cancelar e Tentar de novo somem com a troca: o foco fica na linha em vez de se perder. */
function BackgroundTask({
  status = "running",
  verb,
  object,
  title,
  meta,
  progress,
  href,
  link,
  notify,
  defaultNotify,
  onNotifyChange,
  notifyLabel,
  notifyMenu,
  onCancel,
  onRetry,
  className,
  ref,
  ...props
}: BackgroundTaskProps) {
  const focus = useKeepFocus<HTMLDivElement>(status)
  const rootRef = useMergedRef(focus.ref, ref)
  const plain =
    title ??
    [verb, typeof object === "string" ? object : ""].filter(Boolean).join(" ")
  const word = looks[status].word
  const announcer = useChangeAnnouncement(
    status,
    word ? `${plain}, ${word}` : plain,
  )
  const { cancelLabel, retryLabel, ...rest } = props
  const keepFocus = (action?: () => void) =>
    action &&
    (() => {
      focus.arm()
      action()
    })
  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      data-slot="background-task"
      data-status={status}
      className={cn("min-w-0 outline-none", className)}
      {...rest}
    >
      <WorkRowRoot status={looks[status].row} tone={looks[status].tone}>
        <ReceiptLine>
          <TaskHeader
            status={status}
            verb={verb}
            object={object}
            href={href}
            plain={plain}
          />
          {meta && (
            <ReceiptMeta
              title={typeof meta === "string" ? meta : undefined}
              className="min-w-0 shrink truncate"
            >
              {meta}
            </ReceiptMeta>
          )}
          {link && <ReceiptLink href={link.href}>{link.label}</ReceiptLink>}
          <TaskControls
            status={status}
            notify={{
              notify,
              defaultNotify,
              onNotifyChange,
              notifyLabel,
              notifyMenu,
            }}
            onCancel={keepFocus(onCancel)}
            cancelLabel={cancelLabel}
            onRetry={keepFocus(onRetry)}
            retryLabel={retryLabel}
          />
        </ReceiptLine>
        {status === "running" && progress && (
          <TaskBar {...progress} label={progress.label ?? plain} />
        )}
      </WorkRowRoot>
      {announcer}
    </div>
  )
}

type BackgroundTaskItem = {
  id?: string
  text: string
  /** Com agente, o planeta dele no lugar do giro. */
  agent?: { hue: AgentHue }
  startedAt?: DateInput
  duration?: number
  onStop?: () => void
}

type BackgroundTasksCardProps = Omit<
  React.ComponentProps<"div">,
  "children" | "title"
> & {
  tasks: BackgroundTaskItem[]
  title?: string
  stopLabel?: string
  now?: DateInput
}

/* A linha que sai com o foco o passa ao Parar seguinte, ou ao anterior se era a última; só age
   se o foco caiu no body, para não brigar com a app que já o moveu. */
function useStopFocus() {
  const list = React.useRef<HTMLUListElement>(null)
  const row = React.useCallback((node: HTMLLIElement | null) => {
    if (!node) return undefined
    return () => {
      const doc = node.ownerDocument
      /* O React solta o ref antes de tirar o nó: a linha ainda está na lista. */
      const index = [...(list.current?.children ?? [])].indexOf(node)
      if (index < 0 || !node.contains(doc.activeElement)) return
      queueMicrotask(() => {
        const active = doc.activeElement ?? doc.body
        if (node.isConnected || active !== doc.body) return
        const stops = [...(list.current?.children ?? [])].map((li) =>
          li.querySelector<HTMLElement>("[data-task-stop]"),
        )
        const next = [...stops.slice(index), ...stops.slice(0, index).reverse()]
        next.find(Boolean)?.focus()
      })
    }
  }, [])
  return { list, row }
}

/* O cartão acima do composer com as tarefas que seguem enquanto a conversa anda. */
function BackgroundTasksCard({
  tasks,
  title = "Em segundo plano",
  stopLabel = "Parar",
  now,
  className,
  ...props
}: BackgroundTasksCardProps) {
  const focus = useStopFocus()
  return (
    <ChatCard
      variant="raised"
      data-slot="background-tasks-card"
      className={cn("divide-y-0", className)}
      {...props}
    >
      <div className="flex h-9 items-center gap-2 px-3 text-[13px] font-medium">
        {title}
        <span className="inline-grid h-[18px] min-w-[18px] place-items-center rounded-md bg-accent px-[5px] text-[11px] font-medium text-muted-foreground tabular-nums">
          {tasks.length}
        </span>
      </div>
      <ul ref={focus.list} className="grid px-1 pb-1.5">
        {tasks.map((task, index) => (
          <li
            key={task.id ?? `${index}-${task.text}`}
            ref={focus.row}
            className="flex min-h-7 min-w-0 items-center gap-2 px-2 text-[13px] leading-5"
          >
            {task.agent ? (
              <AgentAvatar hue={task.agent.hue} size={14} />
            ) : (
              <IconBox>
                <Spinner />
              </IconBox>
            )}
            <span className="min-w-0 flex-1 truncate" title={task.text}>
              {task.text}
            </span>
            <WorkRowDuration
              seconds={task.duration}
              startedAt={task.startedAt}
              now={now}
              className="text-xs leading-5 text-muted-foreground"
            />
            {task.onStop && (
              <ReceiptTextButton
                intent="stop"
                data-task-stop=""
                aria-label={`${stopLabel}: ${task.text}`}
                onClick={task.onStop}
              >
                {stopLabel}
              </ReceiptTextButton>
            )}
          </li>
        ))}
      </ul>
    </ChatCard>
  )
}

export type {
  BackgroundTaskItem,
  BackgroundTaskProps,
  BackgroundTaskStatus,
  BackgroundTasksCardProps,
  TaskProgress,
}
export { BackgroundTask, BackgroundTasksCard }
