"use client"

import { cn } from "cn"
import * as React from "react"

import { useMotionPause } from "./activity-motion"
import {
  type DateInput,
  formatClock,
  formatDay,
  formatDayTime,
  formatDuration,
  formatFullDate,
  formatRelative,
  formatTime,
  isDateOnly,
  isoDuration,
  isValidDate,
  toDate,
} from "./chat-format"
import { useHydrated } from "./chat-hooks"

/* O relógio de quem mostra tempo correndo; desligado, não agenda nada. */
function useNow(intervalMs: number, enabled = true) {
  const [now, setNow] = React.useState(() => Date.now())
  React.useEffect(() => {
    if (!enabled) return
    setNow(Date.now())
    const id = window.setInterval(() => setNow(Date.now()), intervalMs)
    return () => window.clearInterval(id)
  }, [intervalMs, enabled])
  return now
}

type ChatTimeFormat = "time" | "day" | "day-time" | "relative"

type ChatTimeProps = Omit<
  React.ComponentProps<"time">,
  "children" | "dateTime"
> & {
  date: DateInput
  format?: ChatTimeFormat
  /** Referência do `relative`. Sem ela, o texto se atualiza a cada minuto. */
  now?: DateInput
  timeZone?: string
}

const formats = {
  time: formatTime,
  day: formatDay,
  "day-time": formatDayTime,
} as const

/* Uma data inválida não derruba a lista: o horário some. O relativo sem `now` só aparece no cliente. */
function ChatTime({
  date,
  format = "time",
  now,
  timeZone,
  className,
  ...props
}: ChatTimeProps) {
  const ticking = format === "relative" && now === undefined
  const hydrated = useHydrated()
  const live = useNow(60_000, ticking)
  if (!isValidDate(date) || (ticking && !hydrated)) return null
  const options = { timeZone }
  const text =
    format === "relative"
      ? formatRelative(date, now ?? live, options)
      : formats[format](date, options)
  return (
    <time
      data-slot="chat-time"
      dateTime={isDateOnly(date) ? date : toDate(date).toISOString()}
      title={formatFullDate(date, options)}
      className={cn(
        "text-xs whitespace-nowrap text-faint-foreground tabular-nums",
        className,
      )}
      {...props}
    >
      {text}
    </time>
  )
}

type DurationProps = Omit<
  React.ComponentProps<"time">,
  "children" | "dateTime"
> & {
  seconds: number
  /** Abaixo disso não mostra nada, como o "1 s" que a linha de trabalho esconde. */
  min?: number
  /** `clock` é o relógio de mídia ("0:42"). */
  format?: "short" | "clock"
}

/* O leitor de tela ouve a palavra inteira ("7 segundos"); a tela mostra "7 s". */
function Duration({
  seconds,
  min = 0,
  format = "short",
  className,
  ...props
}: DurationProps) {
  if (!Number.isFinite(seconds) || seconds < min) return null
  return (
    <time
      data-slot="duration"
      dateTime={isoDuration(seconds)}
      className={cn("whitespace-nowrap tabular-nums", className)}
      {...props}
    >
      <span aria-hidden="true">
        {format === "clock" ? formatClock(seconds) : formatDuration(seconds)}
      </span>
      <span className="sr-only">
        {formatDuration(seconds, { style: "long" })}
      </span>
    </time>
  )
}

type ElapsedTimeProps = Omit<DurationProps, "seconds" | "ref"> & {
  startedAt: DateInput
  /** Relógio injetado (story, teste). Sem ele, conta a cada segundo enquanto está à vista. */
  now?: DateInput
}

function ElapsedTime({ startedAt, now, ...props }: ElapsedTimeProps) {
  const ticking = now === undefined
  const valid = isValidDate(startedAt) && (ticking || isValidDate(now))
  const hydrated = useHydrated()
  const [ref, paused] = useMotionPause<HTMLTimeElement>(ticking)
  const live = useNow(1000, ticking && !paused && valid)
  if (!valid || (ticking && !hydrated)) return null
  const end = ticking ? live : toDate(now).getTime()
  const seconds = Math.max(
    0,
    Math.floor((end - toDate(startedAt).getTime()) / 1000),
  )
  return (
    <Duration ref={ref} data-slot="elapsed-time" seconds={seconds} {...props} />
  )
}

export type { ChatTimeFormat, ChatTimeProps, DurationProps, ElapsedTimeProps }
export { ChatTime, Duration, ElapsedTime, useNow }
