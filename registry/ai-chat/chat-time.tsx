"use client"

import { cn } from "cn"
import * as React from "react"

import { useKitText } from "@/components/ui/kit-text"

import { useMotionPause } from "./activity-motion"
import {
  type DateInput,
  formatClock,
  isDateOnly,
  isoDuration,
  isValidDate,
  toDate,
} from "./chat-format"
import { useHydrated } from "./chat-hooks"
import { chatTimeText } from "./chat-time.text"

/* The clock for whoever shows running time; when off, it schedules nothing. */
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
  /** Reference for `relative`. Without it, the text updates every minute. */
  now?: DateInput
  timeZone?: string
}

/* An invalid date doesn't break the list: the time disappears. Relative without `now` only shows on the client. */
function ChatTime({
  date,
  format = "time",
  now,
  timeZone,
  className,
  ...props
}: ChatTimeProps) {
  const formats = useKitText(chatTimeText)
  const ticking = format === "relative" && now === undefined
  const hydrated = useHydrated()
  const live = useNow(60_000, ticking)
  if (!isValidDate(date) || (ticking && !hydrated)) return null
  const options = { timeZone }
  const text =
    format === "relative"
      ? formats.relative(date, now ?? live, options)
      : formats[format === "day-time" ? "dayTime" : format](date, options)
  return (
    <time
      data-slot="chat-time"
      dateTime={isDateOnly(date) ? date : toDate(date).toISOString()}
      title={formats.fullDate(date, options)}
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
  /** Below this it shows nothing, like the "1 s" that the work row hides. */
  min?: number
  /** `clock` is the media clock ("0:42"). */
  format?: "short" | "clock"
}

/* The screen reader hears the whole word ("7 seconds"); the screen shows "7 s". */
function Duration({
  seconds,
  min = 0,
  format = "short",
  className,
  ...props
}: DurationProps) {
  const { duration } = useKitText(chatTimeText)
  if (!Number.isFinite(seconds) || seconds < min) return null
  return (
    <time
      data-slot="duration"
      dateTime={isoDuration(seconds)}
      className={cn("whitespace-nowrap tabular-nums", className)}
      {...props}
    >
      <span aria-hidden="true">
        {format === "clock" ? formatClock(seconds) : duration(seconds)}
      </span>
      <span className="sr-only">{duration(seconds, { style: "long" })}</span>
    </time>
  )
}

type ElapsedTimeProps = Omit<DurationProps, "seconds" | "ref"> & {
  startedAt: DateInput
  /** Injected clock (story, test). Without it, it counts every second while in view. */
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
export { ChatTime, chatTimeText, Duration, ElapsedTime, useNow }
