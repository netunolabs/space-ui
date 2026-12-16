"use client"

import {
  type Icon,
  IconAlertCircle,
  IconAlertTriangle,
  IconChevronRight,
} from "@tabler/icons-react"
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@ui-sdk/react/collapsible"
import { cn } from "cn"
import * as React from "react"

import {
  Button,
  type ButtonProps,
  buttonVariants,
} from "@/components/ui/button"

import { Spinner } from "./activity-motion"
import { type DateInput, formatDuration, toDate } from "./chat-format"
import { useHydrated } from "./chat-hooks"
import { textLink } from "./chat-prose"
import { useNow } from "./chat-time"
import { useCopy } from "./icon-action"
import { IconBox } from "./icon-box"

type ErrorSeverity = "recoverable" | "blocking"

type RetryAttempt = { current: number; total: number }

type ConversationErrorProps = Omit<React.ComponentProps<"div">, "title"> & {
  /** `blocking` is the alert (the screen reader interrupts); `recoverable`, the amber notice that waits its turn. */
  severity?: ErrorSeverity
  /** What went wrong, in plain language: "Instagram is limiting requests right now". */
  title: React.ReactNode
  /** What happens now and whether anything was lost: "Nothing changed in the campaigns." */
  description?: React.ReactNode
  /** The automatic attempt in progress: it becomes "2 of 5" after the title. */
  attempt?: RetryAttempt
  /** The next automatic attempt: "Trying again in 27 s." counts every second, without being read again. */
  retryAt?: DateInput
  /** Injected clock (story, test). */
  now?: DateInput
  /** Called once when the countdown the row saw running reaches zero; mounting already expired does not call it. */
  onRetryDue?: () => void
  /** Trying now: the icon spins, the title becomes `retryingTitle` and the countdown disappears. */
  retrying?: boolean
  retryingTitle?: string
  /** The action, such as `<ConversationErrorAction icon={IconRefresh}>Try now</ConversationErrorAction>`; a second one shares the fragment. */
  action?: React.ReactNode
  /** The technical code for support, under "Details": "meta_api 503 · req 8f2c". */
  details?: string
  /** `false` on history rows: they mount without a live region and are not read again. */
  live?: boolean
  detailsOpen?: boolean
  defaultDetailsOpen?: boolean
  onDetailsOpenChange?: (open: boolean) => void
}

type CountdownProps = {
  retryAt: DateInput
  now?: DateInput
  onDue?: () => void
}

/* `aria-live="off"`: inside the status, the number that changes every second is not read again. */
function RetryCountdown({ retryAt, now, onDue }: CountdownProps) {
  const hydrated = useHydrated()
  const live = useNow(1000, now === undefined)
  const left = Math.max(
    0,
    Math.ceil(
      (toDate(retryAt).getTime() - toDate(now ?? live).getTime()) / 1000,
    ),
  )
  const armed = React.useRef(false)
  React.useEffect(() => {
    if (left > 0) armed.current = true
    else if (armed.current) {
      armed.current = false
      onDue?.()
    }
  }, [left, onDue])
  if (now === undefined && !hydrated) return null
  return (
    <span aria-live="off" data-slot="retry-countdown">
      Trying again in{" "}
      <span className="tabular-nums">{formatDuration(left)}</span>.
    </span>
  )
}

const copyLabels = {
  idle: "Copy for support",
  copied: "Copied",
  failed: "Couldn't copy",
}

function SupportCode({ code }: { code: string }) {
  const { copy, state, announcer } = useCopy({
    text: code,
    announcement: "Details copied",
  })
  return (
    <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs leading-4">
      <code className="font-mono text-xs tracking-normal break-all text-faint-foreground">
        {code}
      </code>
      <button
        type="button"
        data-copy-state={state}
        onClick={copy}
        className={cn(
          textLink,
          "text-xs text-muted-foreground hover:text-foreground",
        )}
      >
        {copyLabels[state]}
      </button>
      {announcer}
    </div>
  )
}

const actionsRow = "mt-1.5 -ml-2 flex flex-wrap items-center gap-0.5"

type FooterProps = Pick<
  ConversationErrorProps,
  | "action"
  | "details"
  | "detailsOpen"
  | "defaultDetailsOpen"
  | "onDetailsOpenChange"
>

/* When closed, the code leaves the DOM; "Details" stays on the same line as the action. */
function ErrorFooter({
  action,
  details,
  detailsOpen,
  defaultDetailsOpen,
  onDetailsOpenChange,
}: FooterProps) {
  if (!details)
    return action ? <div className={actionsRow}>{action}</div> : null
  return (
    <Collapsible
      open={detailsOpen}
      defaultOpen={defaultDetailsOpen}
      onOpenChange={(next) => onDetailsOpenChange?.(next)}
      render={(part) => (
        <div {...part} data-slot="conversation-error-details" />
      )}
    >
      <div className={actionsRow}>
        {action}
        <CollapsibleTrigger
          render={(part) => <button {...part} type="button" />}
          className="group/details inline-flex h-7 items-center gap-0.5 rounded-lg pr-1.5 pl-2 text-xs text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:inset-ring-2 focus-visible:inset-ring-ring"
        >
          Details
          <IconChevronRight
            aria-hidden="true"
            stroke={1.75}
            className="size-3 transition-[rotate] duration-150 group-data-open/details:rotate-90 reduced-motion:transition-none"
          />
        </CollapsibleTrigger>
      </div>
      <CollapsiblePanel>
        <SupportCode code={details} />
      </CollapsiblePanel>
    </Collapsible>
  )
}

function ErrorIcon({
  blocking,
  retrying,
}: {
  blocking: boolean
  retrying?: boolean
}) {
  if (retrying)
    return (
      <IconBox tone="faint">
        <Spinner />
      </IconBox>
    )
  return (
    <IconBox
      icon={blocking ? IconAlertCircle : IconAlertTriangle}
      tone={blocking ? "danger" : "warning"}
    />
  )
}

/* The live region covers only the title and description: opening "Details" or copying does not make the screen reader reread the row. */
function ConversationError({
  severity = "recoverable",
  title,
  description,
  attempt,
  retryAt,
  now,
  onRetryDue,
  retrying = false,
  retryingTitle = "Trying now…",
  action,
  details,
  detailsOpen,
  defaultDetailsOpen,
  onDetailsOpenChange,
  live = true,
  className,
  ...props
}: ConversationErrorProps) {
  const blocking = severity === "blocking"
  const countdown = retryAt !== undefined && !retrying
  const role = blocking ? "alert" : "status"
  return (
    <div
      data-slot="conversation-error"
      data-severity={severity}
      data-retrying={retrying || undefined}
      className={cn("flex min-w-0 items-start gap-2 px-2 py-1", className)}
      {...props}
    >
      <span className="flex h-5 w-4 shrink-0 items-center justify-center">
        <ErrorIcon blocking={blocking} retrying={retrying} />
      </span>
      <div className="min-w-0 flex-1">
        <div
          role={live ? role : undefined}
          data-slot="conversation-error-message"
        >
          <p className="text-sm leading-5 text-foreground">
            {retrying ? retryingTitle : title}
            {attempt && !retrying && (
              <span className="tabular-nums">
                {" "}
                {attempt.current} of {attempt.total}
              </span>
            )}
          </p>
          {(description || countdown) && (
            <p className="mt-0.5 text-[13px] leading-[18px] text-muted-foreground">
              {description}
              {description && countdown && " "}
              {countdown && (
                <RetryCountdown
                  retryAt={retryAt}
                  now={now}
                  onDue={onRetryDue}
                />
              )}
            </p>
          )}
        </div>
        <ErrorFooter
          action={action}
          details={details}
          detailsOpen={detailsOpen}
          defaultDetailsOpen={defaultDetailsOpen}
          onDetailsOpenChange={onDetailsOpenChange}
        />
      </div>
    </div>
  )
}

const actionLook =
  "h-auto min-h-7 justify-start gap-1.5 rounded-lg px-2 py-1 text-left whitespace-normal text-foreground has-[>svg]:px-2 [&>svg]:text-icon"

type ConversationErrorActionProps = Omit<
  ButtonProps,
  "variant" | "size" | "children"
> & {
  icon?: Icon
  children?: React.ReactNode
}

function ConversationErrorAction({
  icon: Glyph,
  className,
  children,
  ...props
}: ConversationErrorActionProps) {
  return (
    <Button
      variant="ghost"
      size="sm"
      className={cn(actionLook, className)}
      {...props}
    >
      {Glyph && <Glyph aria-hidden="true" stroke={1.75} className="size-3.5" />}
      {children}
    </Button>
  )
}

type ConversationErrorLinkProps = React.ComponentProps<"a"> & { icon?: Icon }

/* For outside the app, such as the platform's status page: opens in a new tab. */
function ConversationErrorLink({
  icon: Glyph,
  className,
  children,
  ...props
}: ConversationErrorLinkProps) {
  return (
    <a
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        buttonVariants({ variant: "ghost", size: "sm" }),
        actionLook,
        className,
      )}
      {...props}
    >
      {Glyph && <Glyph aria-hidden="true" stroke={1.75} className="size-3.5" />}
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}

export type {
  ConversationErrorActionProps,
  ConversationErrorLinkProps,
  ConversationErrorProps,
  ErrorSeverity,
  RetryAttempt,
}
export { ConversationError, ConversationErrorAction, ConversationErrorLink }
