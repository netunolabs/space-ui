"use client"

import {
  IconAlertCircle,
  IconClock,
  IconWifi,
  IconWifiOff,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"

import { Spinner } from "./activity-motion"
import { useAnnouncer } from "./announcer"
import {
  type DateInput,
  formatCount,
  formatRelative,
  toDate,
} from "./chat-format"
import { useHydrated, useMergedRef, useRetryFocus } from "./chat-hooks"
import { textLink } from "./chat-prose"
import { useNow } from "./chat-time"
import { IconBox } from "./icon-box"

type ConnectionStatus = "online" | "offline" | "reconnecting"

type OfflineBannerProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Online, the bar stays closed; on return, it shows "Back online" for `backDuration`. */
  status: ConnectionStatus
  /** "Reconnecting… attempt 3" in `reconnecting` and `retrying`; in `offline`, "Still offline (attempt 3)". */
  attempt?: number
  /** An attempt in progress, as after "Try now": the icon spins and the button is off. */
  retrying?: boolean
  /** Since when it has been offline. Without it, counts from when the bar saw the drop. */
  offlineSince?: DateInput
  /** Injected clock (story, test). */
  now?: DateInput
  /** The agent goes on in the server: the bar says "The agent keeps working." */
  agentWorking?: boolean
  /** Queued messages sent on return: "1 message sent." */
  sentCount?: number
  onRetry?: () => void
  /** How long "Back online" stays before the bar closes, in ms. */
  backDuration?: number
}

const LATE_MS = 30_000
const QUEUE = "Your message goes out when the internet is back."
const OFFLINE = `You're offline. ${QUEUE}`
const OFFLINE_SPOKEN = "You're offline. Whatever you send waits in the queue."

type Phase = "quiet" | "offline" | "back"

/* The first render counts as coming from online: mounting while offline also warns.
   On return, the sentence follows a `sentCount` that arrives later. */
function useConnectionPhase(
  online: boolean,
  backDuration: number,
  backText: string,
) {
  const [phase, setPhase] = React.useState<Phase>("quiet")
  const [since, setSince] = React.useState<number>()
  const was = React.useRef(true)
  React.useEffect(() => {
    if (online !== was.current) {
      setPhase(online ? "back" : "offline")
      setSince(online ? undefined : Date.now())
    }
    was.current = online
  }, [online])
  const back = phase === "back"
  React.useEffect(() => {
    if (!back || !Number.isFinite(backDuration)) return
    const timer = window.setTimeout(() => setPhase("quiet"), backDuration)
    return () => window.clearTimeout(timer)
  }, [back, backDuration])
  const spoken = { quiet: "", offline: OFFLINE_SPOKEN, back: backText }[phase]
  return { back, spoken, since }
}

type MessageParts = Pick<
  OfflineBannerProps,
  "status" | "attempt" | "retrying"
> & { away: string; agentWorking: boolean }

function offlineMessage(parts: MessageParts) {
  const { status, attempt, retrying, away, agentWorking } = parts
  const tries = attempt === undefined ? "" : ` attempt ${attempt}`
  if (retrying) return `Reconnecting…${tries}`
  if (status === "reconnecting")
    return [
      tries ? `Reconnecting…${tries}.` : "Reconnecting…",
      away && `Offline ${away}.`,
      QUEUE,
    ]
      .filter(Boolean)
      .join(" ")
  if (attempt !== undefined)
    return `Still offline (attempt ${attempt}). ${QUEUE}`
  return agentWorking ? `${OFFLINE} The agent keeps working.` : OFFLINE
}

type ClockOptions = {
  online: boolean
  offlineSince?: DateInput
  now?: DateInput
  since?: number
}

/* How long ago it dropped: the icon turns amber at 30 s and the text says "2 min ago" from 1 min on. */
function useOfflineClock({ online, offlineSince, now, since }: ClockOptions) {
  const hydrated = useHydrated()
  const live = useNow(1000, !online && now === undefined)
  const current = toDate(now ?? live).getTime()
  const start =
    offlineSince === undefined ? since : toDate(offlineSince).getTime()
  if (start === undefined || (now === undefined && !hydrated))
    return { late: false, away: "" }
  const elapsed = current - start
  return {
    late: elapsed >= LATE_MS,
    away: elapsed >= 60_000 ? formatRelative(start, current) : "",
  }
}

const backMessage = (sent: number) =>
  sent
    ? `Back online. ${formatCount(sent, "message sent", "messages sent")}.`
    : "Back online."

/* The composer stays on and sends to the queue. useAnnouncer reads only the drop and the return,
   outside the bar: once closed, it is not read again. */
function OfflineBanner({
  status,
  attempt,
  retrying = false,
  offlineSince,
  now,
  agentWorking = true,
  sentCount = 0,
  onRetry,
  backDuration = 2000,
  className,
  ref,
  ...props
}: OfflineBannerProps) {
  const online = status === "online"
  const backText = backMessage(sentCount)
  const { back, spoken, since } = useConnectionPhase(
    online,
    backDuration,
    backText,
  )
  const { late, away } = useOfflineClock({ online, offlineSince, now, since })
  const { announce, region } = useAnnouncer()
  React.useEffect(() => {
    if (spoken) announce(spoken)
  }, [spoken, announce])
  const root = React.useRef<HTMLDivElement>(null)
  const rootRef = useMergedRef(root, ref)
  /* A focused "Try now" leaves when the connection returns: focus stays on the bar, not the body. */
  const keepFocus = useRetryFocus(online, { container: root })
  const open = !online || back
  const tone = back ? "success" : late ? "warning" : "default"
  const spinning = retrying && !online
  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      data-slot="offline-banner"
      data-status={status}
      data-open={open || undefined}
      className={cn("outline-none", className)}
      {...props}
    >
      <div
        aria-hidden={!open || undefined}
        inert={!open}
        className={cn(
          "grid transition-[grid-template-rows] duration-180 ease-out reduced-motion:transition-none",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="flex min-h-8 items-center gap-2 border-b border-border-subtle bg-surface-recessed py-1 pr-2 pl-4 text-[13px] leading-[18px] text-muted-foreground">
            <IconBox
              icon={spinning ? undefined : online ? IconWifi : IconWifiOff}
              tone={tone}
              className="[&>svg]:size-3.5"
            >
              <Spinner />
            </IconBox>
            <span className="min-w-0 flex-1 py-[3px]">
              {online
                ? backText
                : offlineMessage({
                    status,
                    attempt,
                    retrying,
                    away,
                    agentWorking,
                  })}
            </span>
            {!online && onRetry && (
              <Button
                variant="ghost"
                size="xs"
                disabled={spinning}
                focusableWhenDisabled
                onFocus={keepFocus}
                onClick={onRetry}
                className="h-6 shrink-0 rounded-lg px-2 text-[13px] text-foreground"
              >
                Try now
              </Button>
            )}
          </div>
        </div>
      </div>
      {region}
    </div>
  )
}

type OutboxStatus = "queued" | "failed"

type OutboxMessageProps = React.ComponentProps<"div"> & {
  /** `queued` fades the bubble to 60% with "Queued"; `failed` says "Not sent" in red. */
  status: OutboxStatus
  onEdit?: () => void
  onRemove?: () => void
  onRetry?: () => void
}

const lineButton = "h-6 rounded-lg px-1.5 text-xs font-normal"

/* The person's bubble comes as a child; the line below says whether it is queued or did not go. */
function OutboxMessage({
  status,
  onEdit,
  onRemove,
  onRetry,
  className,
  children,
  ...props
}: OutboxMessageProps) {
  const queued = status === "queued"
  return (
    <div
      data-slot="outbox-message"
      data-status={status}
      className={cn("grid gap-1", className)}
      {...props}
    >
      <div
        className={cn(
          "transition-opacity duration-150 reduced-motion:transition-none",
          queued && "opacity-60",
        )}
      >
        {children}
      </div>
      {queued ? (
        <p className="flex items-center justify-end gap-1 text-xs leading-4 text-muted-foreground">
          <IconClock aria-hidden="true" stroke={1.75} className="size-3" />
          <span className="mr-1">Queued</span>
          {onEdit && (
            <Button
              variant="ghost"
              size="xs"
              aria-label="Edit message in the queue"
              onClick={onEdit}
              className={lineButton}
            >
              Edit
            </Button>
          )}
          {onRemove && (
            <Button
              variant="ghost"
              size="xs"
              aria-label="Remove message from the queue"
              onClick={onRemove}
              className={lineButton}
            >
              Remove
            </Button>
          )}
        </p>
      ) : (
        <p className="flex items-center justify-end gap-1 text-xs leading-4 text-status-danger-text">
          <IconAlertCircle
            aria-hidden="true"
            stroke={1.75}
            className="size-3"
          />
          Not sent ·
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className={cn(textLink, "text-current decoration-current")}
            >
              Try again
            </button>
          )}
        </p>
      )}
    </div>
  )
}

export type {
  ConnectionStatus,
  OfflineBannerProps,
  OutboxMessageProps,
  OutboxStatus,
}
export { OfflineBanner, OutboxMessage }
