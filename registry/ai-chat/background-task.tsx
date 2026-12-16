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

/* Only the canceled one dims; the ready one has full strength, because it is the result. */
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
    word: "canceled",
  },
  failed: {
    icon: IconCircleX,
    iconTone: "danger",
    row: "error",
    tone: "live",
    word: "failed",
  },
}

type TaskProgress = {
  /** Steps done; without a value, the bar is indeterminate. */
  value?: number | null
  max?: number
  /** The bar's name for screen readers. */
  label?: string
}

/* Screen readers hear the step ("step 2 of 3"), not the percentage. */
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
          current === null ? "in progress" : `step ${current} of ${max}`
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
    /** The verb in the tense of the status: "Generating", "Generate", "Queued:". */
    verb?: string
    object?: React.ReactNode
    /** The text for the `title` and the announcement; by default, verb and object when they are text. */
    title?: string
    /** "about 3 min · step 2 of 3: captions", the reason of the failure, the size of the result. */
    meta?: React.ReactNode
    /** The steps on the 2px bar, only while it runs. */
    progress?: TaskProgress
    /** Ready: the whole line becomes the link to the result. */
    href?: string
    /** A link beside it, such as "View scheduled". */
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

/* When ready, the whole line becomes the link to the result. */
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
  cancelLabel = "Cancel",
  onRetry,
  retryLabel = "Try again",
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

/* Announces a change of `state` (the task ready or canceled), never the mount. */
function useChangeAnnouncement(state: string, text: string) {
  const { announce, region } = useAnnouncer()
  useChange(state, () => announce(text))
  return region
}

/* Takes minutes or days. Cancel and Try again go away with the change: the focus stays on the line instead of getting lost. */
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
  /** With an agent, its planet in place of the spinner. */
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

/* A row that leaves with the focus hands it to the next Stop, or the previous one if it was last; it only acts
   if the focus fell to the body. */
function useStopFocus() {
  const list = React.useRef<HTMLUListElement>(null)
  const row = React.useCallback((node: HTMLLIElement | null) => {
    if (!node) return undefined
    return () => {
      const doc = node.ownerDocument
      /* React releases the ref before removing the node: the row is still in the list. */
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

/* The card above the composer with the tasks that keep running while the conversation goes on. */
function BackgroundTasksCard({
  tasks,
  title = "In the background",
  stopLabel = "Stop",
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
