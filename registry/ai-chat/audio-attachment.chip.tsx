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
  /** Os picos do áudio, de 0 a 1, um por barra. */
  peaks?: number[]
  /** De 0 a 1: as barras antes dele ficam na cor do texto. */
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
    /** De 0 a 100, enquanto envia. */
    progress?: number
    /** Em segundos. Acima de `maxDuration`, o chip fica âmbar. */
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
        aria-label={`Enviando ${name}`}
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
        Não enviou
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
          , acima do limite de {formatDuration(maxDuration)}
        </span>
      )}
    </span>
  )
}

/* O chip do áudio no composer. Acima do limite ele só avisa: quem impede o envio é o composer. */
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
    if (status === "failed") announce(`${name} não foi enviado`)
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
          Tentar de novo<span className="sr-only"> o envio de {name}</span>
        </Button>
      )}
      {onRemove && (
        <IconAction
          ref={remove}
          size="xs"
          label={`Remover ${name}`}
          tooltip="Remover"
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
        Áudio de até {formatDuration(maxDuration)}. Este tem{" "}
        {formatClock(duration)}: corte o trecho que importa ou envie em partes.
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
