"use client"

import { IconChevronUp, IconRefresh } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"

import { ShineText, Skeleton, Spinner } from "./activity-motion"
import { type DateInput, formatDay } from "./chat-format"
import { useDelayed, useMergedRef, useRetryFocus } from "./chat-hooks"

const LINES = ["w-11/12", "w-full", "w-3/4"]
const ROWS = ["w-2/5", "w-1/2", "w-1/3"]
const TAIL = ["w-full", "w-3/5"]

type DelayedProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** In ms. The skeleton waits 200 ms; fetching the new ones, 1 s: a fast load doesn't flash anything. */
  delay?: number
  label?: string
}

function ConversationSkeleton({
  delay = 200,
  label = "Loading the conversation",
  className,
  ...props
}: DelayedProps) {
  const shown = useDelayed(true, delay)
  return (
    <div
      role="status"
      aria-label={label}
      data-slot="conversation-skeleton"
      className={cn("mt-2 grid gap-5 px-2", className)}
      {...props}
    >
      {shown && (
        <>
          <Skeleton className="ml-auto h-12 w-3/5 rounded-xl" />
          <div className="grid gap-2">
            {LINES.map((width) => (
              <Skeleton key={width} className={width} />
            ))}
          </div>
          <div className="grid gap-2.5">
            {ROWS.map((width) => (
              <div key={width} className="flex items-center gap-2">
                <Skeleton className="size-3.5 shrink-0" />
                <Skeleton className={cn("h-3", width)} />
              </div>
            ))}
          </div>
          <div className="grid gap-2">
            {TAIL.map((width) => (
              <Skeleton key={width} className={width} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function ConversationCatchUp({
  delay = 1000,
  label = "Fetching the newest messages…",
  className,
  ...props
}: DelayedProps) {
  const shown = useDelayed(true, delay)
  return (
    <div
      role="status"
      data-slot="conversation-catch-up"
      className={cn("mt-4 flex min-h-7 items-center px-2", className)}
      {...props}
    >
      {shown && <ShineText>{label}</ShineText>}
    </div>
  )
}

type OlderMessagesState = "idle" | "loading" | "start"

type OlderMessagesProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** `idle` shows the button, `loading` the fetch and `start` the beginning. On `start`, the app focuses the first message. */
  state?: OlderMessagesState
  onLoad?: () => void
  /** The day of the first message, in the `start` state. */
  startedAt?: DateInput
  timeZone?: string
  loadLabel?: string
  loadingLabel?: string
  startLabel?: string
}

const startLine =
  "gap-2.5 text-faint-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border"

/* A single live region swaps the content; the button's focus moves to it and doesn't fall to the body. */
function OlderMessages({
  state = "idle",
  onLoad,
  startedAt,
  timeZone,
  loadLabel = "Load older messages",
  loadingLabel = "Fetching older messages…",
  startLabel = "Start of the conversation",
  className,
  ref,
  ...props
}: OlderMessagesProps) {
  const region = React.useRef<HTMLDivElement>(null)
  const regionRef = useMergedRef(region, ref)
  const keepFocus = useRetryFocus(state, {
    container: region,
    settled: (next) => next !== "loading",
  })
  const day =
    state === "start" && startedAt !== undefined
      ? formatDay(startedAt, { timeZone })
      : ""
  return (
    <div
      ref={regionRef}
      role="status"
      tabIndex={-1}
      data-slot="older-messages"
      data-state={state}
      className={cn(
        "flex items-center justify-center text-xs outline-none",
        state === "start" ? startLine : "min-h-7 gap-1.5 text-muted-foreground",
        className,
      )}
      {...props}
    >
      {state === "idle" && (
        <Button
          variant="raised"
          size="compact"
          className="text-muted-foreground"
          onClick={() => {
            keepFocus()
            onLoad?.()
          }}
        >
          <IconChevronUp aria-hidden="true" className="size-3.5 text-icon" />
          {loadLabel}
        </Button>
      )}
      {state === "loading" && (
        <>
          <Spinner className="size-3" />
          {loadingLabel}
        </>
      )}
      {state === "start" && (day ? `${startLabel} · ${day}` : startLabel)}
    </div>
  )
}

type ConversationLoadErrorProps = Omit<
  React.ComponentProps<"div">,
  "children" | "title"
> & {
  title?: string
  description?: React.ReactNode
  onRetry?: () => void
  retryLabel?: string
}

function ConversationLoadError({
  title = "The conversation couldn't open",
  description,
  onRetry,
  retryLabel = "Try again",
  className,
  ...props
}: ConversationLoadErrorProps) {
  return (
    <div
      role="alert"
      data-slot="conversation-load-error"
      className={cn(
        "grid justify-items-center gap-1 px-4 py-14 text-center text-sm",
        className,
      )}
      {...props}
    >
      <p className="text-status-danger-text">{title}</p>
      {description && (
        <p className="text-[0.8125rem] leading-[18px] text-muted-foreground">
          {description}
        </p>
      )}
      {onRetry && (
        <Button
          variant="raised"
          size="compact"
          className="mt-2.5 text-sm"
          onClick={onRetry}
        >
          <IconRefresh aria-hidden="true" className="size-3.5 text-icon" />
          {retryLabel}
        </Button>
      )}
    </div>
  )
}

function ComposerSkeleton({
  label = "Loading the message box",
  className,
  ...props
}: Omit<DelayedProps, "delay">) {
  return (
    <div
      role="status"
      aria-label={label}
      data-slot="composer-skeleton"
      className={className}
      {...props}
    >
      <Skeleton className="h-[124px] rounded-xl" />
    </div>
  )
}

export type {
  ConversationLoadErrorProps,
  DelayedProps as ConversationSkeletonProps,
  OlderMessagesProps,
  OlderMessagesState,
}
export {
  ComposerSkeleton,
  ConversationCatchUp,
  ConversationLoadError,
  ConversationSkeleton,
  OlderMessages,
}
