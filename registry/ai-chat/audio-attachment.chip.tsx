"use client"

import { IconAlertCircle, IconAlertTriangle, IconX } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"

import { Spinner } from "./activity-motion"
import { useAnnouncer } from "./announcer"
import { formatClock, formatDuration, formatNumber } from "./chat-format"
import { useRetryFocus } from "./chat-hooks"
import { IconAction } from "./icon-action"
import { IconBox } from "./icon-box"

const MAX_DURATION = 600

type WaveformProps = {
  /** The audio peaks, from 0 to 1, one per bar. */
  peaks?: number[]
  /** From 0 to 1: the bars before it take the text color. */
  progress?: number
  mini?: boolean
}

const FLAT = Array.from({ length: 20 }, () => 0.4)

function AudioWaveform({ peaks, progress = 0, mini }: WaveformProps) {
  const bars = peaks?.length ? peaks : FLAT
  const played = Math.round(progress * bars.length)
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex min-w-0 items-center gap-px overflow-hidden",
        mini ? "h-4 w-[60px] shrink-0" : "h-5 w-full",
      )}
    >
      {bars.map((peak, index) => (
        <span
          key={index}
          style={{ height: `${Math.round(Math.max(0.15, peak) * 100)}%` }}
          className={cn(
            "w-0.5 shrink-0 rounded-[1px]",
            mini && "bg-muted-foreground",
            !mini && (index < played ? "bg-foreground" : "bg-input"),
          )}
        />
      ))}
    </span>
  )
}

type AudioChipStatus = "uploading" | "ready" | "failed"

type AudioChipProps = Omit<React.ComponentProps<"div">, "children"> &
  Pick<WaveformProps, "peaks"> & {
    name: string
    status?: AudioChipStatus
    /** From 0 to 100, while sending. */
    progress?: number
    /** In seconds. Above `maxDuration`, the chip turns amber. */
    duration?: number
    maxDuration?: number
    onRemove?: () => void
    onRetry?: () => void
  }

function ChipStatus({
  name,
  status,
  progress = 0,
  duration,
  maxDuration = MAX_DURATION,
  long,
}: Pick<AudioChipProps, "name" | "progress" | "duration" | "maxDuration"> & {
  status: AudioChipStatus
  long: boolean
}) {
  if (status === "uploading")
    return (
      <span
        role="progressbar"
        aria-label={`Sending ${name}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        className="text-xs whitespace-nowrap text-muted-foreground tabular-nums"
      >
        {formatNumber(progress, { fractionDigits: 0 })}%
      </span>
    )
  if (status === "failed")
    return (
      <span className="text-xs whitespace-nowrap text-status-danger-text">
        Not sent
      </span>
    )
  if (duration === undefined) return null
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-xs whitespace-nowrap tabular-nums",
        long ? "text-status-warning-text" : "text-muted-foreground",
      )}
    >
      {long && (
        <IconAlertTriangle
          aria-hidden="true"
          stroke={1.75}
          className="size-3"
        />
      )}
      {formatClock(duration)}
      {long && (
        <span className="sr-only">
          , over the limit of {formatDuration(maxDuration)}
        </span>
      )}
    </span>
  )
}

/* The audio chip in the composer. Above the limit it only warns: the composer is what blocks sending. */
function AudioChip({
  name,
  status = "ready",
  progress,
  duration,
  maxDuration = MAX_DURATION,
  peaks,
  onRemove,
  onRetry,
  className,
  ...props
}: AudioChipProps) {
  const long =
    status === "ready" && duration !== undefined && duration > maxDuration
  const remove = React.useRef<HTMLButtonElement>(null)
  const armRetry = useRetryFocus(status, { target: () => remove.current })
  const { announce, region } = useAnnouncer()
  React.useEffect(() => {
    if (status === "failed") announce(`${name} was not sent`)
  }, [status, name, announce])
  return (
    <div
      data-slot="audio-chip"
      data-status={long ? "too-long" : status}
      className={cn(
        "inline-flex h-8 max-w-full min-w-0 items-center gap-2 rounded-lg border bg-background pr-1 pl-2 text-xs",
        status === "failed" && "border-status-danger/45",
        long && "border-status-warning/50",
        className,
      )}
      {...props}
    >
      {status === "uploading" && (
        <IconBox tone="faint">
          <Spinner />
        </IconBox>
      )}
      {status === "failed" && <IconBox icon={IconAlertCircle} tone="danger" />}
      {status === "ready" && <AudioWaveform peaks={peaks} mini />}
      <span title={name} className="max-w-[180px] min-w-0 truncate text-[13px]">
        {name}
      </span>
      <ChipStatus
        name={name}
        status={status}
        progress={progress}
        duration={duration}
        maxDuration={maxDuration}
        long={long}
      />
      {status === "failed" && onRetry && (
        <Button
          variant="quiet"
          size="xs"
          className="font-normal"
          onClick={() => {
            armRetry()
            onRetry()
          }}
        >
          Try again<span className="sr-only"> sending {name}</span>
        </Button>
      )}
      {onRemove && (
        <IconAction
          ref={remove}
          size="xs"
          label={`Remove ${name}`}
          tooltip="Remove"
          icon={IconX}
          iconClassName="size-3"
          onClick={onRemove}
        />
      )}
      {region}
    </div>
  )
}

type AudioLimitNoticeProps = Omit<React.ComponentProps<"p">, "children"> & {
  duration: number
  maxDuration?: number
}

function AudioLimitNotice({
  duration,
  maxDuration = MAX_DURATION,
  className,
  ...props
}: AudioLimitNoticeProps) {
  return (
    <p
      className={cn(
        "flex gap-1.5 px-1 text-[13px] leading-[18px] text-status-warning-text",
        className,
      )}
      {...props}
    >
      <IconAlertTriangle
        aria-hidden="true"
        stroke={1.75}
        className="mt-0.5 size-3.5 shrink-0"
      />
      <span>
        Audio up to {formatDuration(maxDuration)}. This one is{" "}
        {formatClock(duration)}: trim it to the part that matters or send it in
        parts.
      </span>
    </p>
  )
}

export type {
  AudioChipProps,
  AudioChipStatus,
  AudioLimitNoticeProps,
  WaveformProps as AudioWaveformProps,
}
export { AudioChip, AudioLimitNotice, AudioWaveform }
