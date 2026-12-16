"use client"

import {
  IconAlertCircle,
  IconAlertTriangle,
  IconCalendarTime,
} from "@tabler/icons-react"
import { Calendar } from "@ui-sdk/react/calendar"
import * as React from "react"

import { DatePickerCalendar } from "@/components/ui/date-picker"
import { RadioGroup, RadioOption } from "@/components/ui/radio-group"

import { Skeleton } from "./activity-motion"
import { type DateInput, formatDay, formatTime } from "./chat-format"
import { RequestNote } from "./request-frame"

type ScheduleValue = {
  /** The day, in ISO (YYYY-MM-DD). */
  date: string
  /** The time, "18:00"; empty until the person picks one. */
  time: string
}

type ScheduleSuggestion = ScheduleValue & {
  /** Why this time: "your most active audience". */
  reason?: string
  /** How active the audience is at this time, from 0 to 1, in the small bar. */
  activity?: number
}

type ScheduleConflict = ScheduleValue & {
  /** What is already booked: "Holiday Kit Reels". */
  label: string
}

type ScheduleCheck = {
  tone: "info" | "warning" | "danger"
  text: string
  /** Scheduling stays possible: the notice is only a conflict. */
  allowed: boolean
}

/* "18", "18h", "18h30", "18:30" and "1830" become minutes of the day; anything else, `null`. */
function parseTime(text: string) {
  const clean = text.trim().toLowerCase().replace(/\s+/g, "")
  const match =
    /^(\d{1,2})(?:[h:.](\d{2})?)?$/.exec(clean) ??
    /^(\d{2})(\d{2})$/.exec(clean)
  if (!match) return null
  const hours = Number(match[1])
  const minutes = Number(match[2] ?? 0)
  return hours > 23 || minutes > 59 ? null : hours * 60 + minutes
}

const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`

/* The current day and time in the account's time zone, not the browser's. */
function zonedNow(now: DateInput, timeZone: string) {
  const parts: Partial<Record<Intl.DateTimeFormatPartTypes, string>> = {}
  for (const part of new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(now)))
    parts[part.type] = part.value
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  }
}

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1)

const keyOf = (value: ScheduleValue) => `${value.date}T${value.time}`

type CheckInput = {
  value: ScheduleValue | null
  typedInvalid: boolean
  now: DateInput
  timeZone: string
  conflicts: ScheduleConflict[]
  suggested: boolean
}

function checkSchedule(input: CheckInput): ScheduleCheck | undefined {
  const { value, now, timeZone } = input
  if (input.typedInvalid)
    return {
      tone: "danger",
      text: "Use a time such as 18:00",
      allowed: false,
    }
  if (!value?.date || !value.time) return undefined
  const today = zonedNow(now, timeZone)
  const minutes = parseTime(value.time) ?? 0
  if (
    value.date < today.date ||
    (value.date === today.date && minutes <= today.minutes)
  )
    return {
      tone: "danger",
      text: `That time has passed. It's ${formatTime(now, { timeZone })} now.`,
      allowed: false,
    }
  const conflict = input.conflicts.find((item) => keyOf(item) === keyOf(value))
  if (conflict)
    return {
      tone: "warning",
      text: `There's already a post at ${value.time}: ${conflict.label}`,
      allowed: true,
    }
  if (input.suggested) return undefined
  return {
    tone: "info",
    text: `${capitalize(formatDay(value.date))}, at ${value.time}`,
    allowed: true,
  }
}

const checkIcons = {
  info: IconCalendarTime,
  warning: IconAlertTriangle,
  danger: IconAlertCircle,
}

const checkTones = {
  info: "muted",
  warning: "warning",
  danger: "danger",
} as const

function ScheduleMessage({ id, check }: { id: string; check?: ScheduleCheck }) {
  return (
    <div id={id} aria-live="polite" data-slot="schedule-message">
      {check && (
        <RequestNote
          icon={checkIcons[check.tone]}
          tone={checkTones[check.tone]}
          className="px-2 pt-1.5"
        >
          {check.text}
        </RequestNote>
      )}
    </div>
  )
}

function ActivityBar({ activity }: { activity: number }) {
  return (
    <span
      aria-hidden="true"
      className="h-0.75 w-9 shrink-0 overflow-hidden rounded-xs bg-accent"
    >
      <span
        className="block h-full rounded-[inherit] bg-foreground/55"
        style={{
          width: `${Math.round(Math.min(1, Math.max(0, activity)) * 100)}%`,
        }}
      />
    </span>
  )
}

type SuggestionsProps = {
  suggestions: ScheduleSuggestion[]
  loading?: boolean
  selected: string | null
  onPick: (suggestion: ScheduleSuggestion) => void
}

const skeletonRows = [
  [62, 40],
  [55, 46],
  [58, 34],
]

/* A radio group: arrows change the suggestion and Enter picks the focused one (in ui-sdk it only submits the form). */
function Suggestions({
  suggestions,
  loading,
  selected,
  onPick,
}: SuggestionsProps) {
  const id = React.useId()
  return (
    <div aria-busy={loading || undefined} data-slot="schedule-suggestions">
      <p
        id={id}
        className="px-2 pt-1.5 pb-1 text-xs leading-4 text-muted-foreground"
      >
        Suggestions for your audience
      </p>
      {loading ? (
        <div
          role="img"
          aria-label="Fetching the best times for your audience…"
          className="grid gap-0.5"
        >
          {skeletonRows.map(([title, reason]) => (
            <div key={title} className="flex h-10 items-center gap-2.5 px-2">
              <span className="grid flex-1 gap-1.5">
                <Skeleton className="h-2.5" style={{ width: `${title}%` }} />
                <Skeleton className="h-2" style={{ width: `${reason}%` }} />
              </span>
              <Skeleton className="h-0.75 w-9 rounded-xs" />
            </div>
          ))}
        </div>
      ) : (
        <RadioGroup
          aria-labelledby={id}
          value={selected}
          onValueChange={(key) => {
            const pick = suggestions.find((item) => keyOf(item) === key)
            if (pick) onPick(pick)
          }}
          className="gap-0.5"
        >
          {suggestions.map((item) => (
            <RadioOption
              key={keyOf(item)}
              value={keyOf(item)}
              indicator={false}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return
                event.preventDefault()
                onPick(item)
              }}
              className="h-10 items-center px-2"
            >
              <span className="grid min-w-0 flex-1">
                <span className="truncate text-sm leading-[18px] tabular-nums">
                  {capitalize(formatDay(item.date))} · {item.time}
                </span>
                {item.reason && (
                  <span className="truncate text-xs leading-[15px] text-muted-foreground">
                    {item.reason}
                  </span>
                )}
              </span>
              {item.activity !== undefined && (
                <ActivityBar activity={item.activity} />
              )}
            </RadioOption>
          ))}
        </RadioGroup>
      )}
    </div>
  )
}

type DayPickerProps = {
  value: string | null
  month: string
  onMonthChange: (month: string) => void
  today: string
  timeZone: string
  onPick: (date: string) => void
}

/* Arrows move the focus between days and Enter picks (ui-sdk grid, APG pattern). */
function DayPicker({
  value,
  month,
  onMonthChange,
  today,
  timeZone,
  onPick,
}: DayPickerProps) {
  return (
    <Calendar
      value={value}
      onValueChange={(next) => typeof next === "string" && onPick(next)}
      month={month}
      onMonthChange={onMonthChange}
      min={today}
      today={today}
      timeZone={timeZone}
      locale="en-US"
      weekdayFormat="narrow"
      showOutsideDays={false}
    >
      <DatePickerCalendar size="compact" variant="neutral" />
    </Calendar>
  )
}

export type {
  ScheduleCheck,
  ScheduleConflict,
  ScheduleSuggestion,
  ScheduleValue,
}
export {
  checkSchedule,
  clock,
  DayPicker,
  keyOf,
  parseTime,
  ScheduleMessage,
  Suggestions,
  zonedNow,
}
