"use client"

import { type Icon, IconCalendarTime } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

import { formatDay } from "./chat-format"
import { useControllableState, useSyncedState } from "./chat-hooks"
import { RequestButton } from "./request-frame"
import {
  checkSchedule,
  clock,
  DayPicker,
  keyOf,
  parseTime,
  type ScheduleConflict,
  ScheduleMessage,
  type ScheduleSuggestion,
  type ScheduleValue,
  Suggestions,
  zonedNow,
} from "./schedule-post.picker"
import { StatusLabel } from "./status-label"

type SchedulePickerProps = {
  value?: ScheduleValue | null
  defaultValue?: ScheduleValue | null
  onValueChange?: (value: ScheduleValue | null) => void
  suggestions?: ScheduleSuggestion[]
  /** The suggestions are still coming: empty rows in their place, and the calendar already works. */
  loadingSuggestions?: boolean
  /** Now, to know what has already passed. */
  now: string | Date | number
  /** The account's time zone. Always written below the time. */
  timeZone?: string
  timeZoneLabel?: string
  /** The other scheduled posts: landing on the same time asks for confirmation. */
  conflicts?: ScheduleConflict[]
  onSchedule?: (value: ScheduleValue) => void
  /** The schedule is being sent: the button spins. */
  scheduling?: boolean
  submitLabel?: string
  label?: string
  className?: string
}

/* Takes "18h" or "18:00". The text only counts (and is only checked) on blur or Enter; when invalid, it stays with the error. */
function TimeField({
  value,
  onChange,
  invalid,
  describedBy,
  onTyped,
}: {
  value: string
  onChange: (time: string) => void
  invalid: boolean
  describedBy: string
  onTyped: (text: string | undefined) => void
}) {
  const id = React.useId()
  const [draft, setDraft] = React.useState<string>()
  const [shown, setShown] = React.useState(value)
  if (shown !== value) {
    setShown(value)
    setDraft(undefined)
  }
  const commit = () => {
    if (draft === undefined) return
    const minutes = parseTime(draft)
    if (minutes === null && draft.trim() !== "") {
      onTyped(draft)
      return
    }
    setDraft(undefined)
    onTyped(undefined)
    onChange(minutes === null ? "" : clock(minutes))
  }
  return (
    <div className="flex items-center gap-2 px-2 pt-2 pb-0.5">
      <label htmlFor={id} className="text-[13px] text-muted-foreground">
        Time
      </label>
      <Input
        id={id}
        value={draft ?? value}
        placeholder="18:00"
        inputMode="numeric"
        autoComplete="off"
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className="h-8 w-21 bg-background px-2.5 tabular-nums dark:bg-background"
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key !== "Enter") return
          event.preventDefault()
          commit()
        }}
      />
    </div>
  )
}

const NO_SUGGESTIONS: ScheduleSuggestion[] = []
const NO_CONFLICTS: ScheduleConflict[] = []

/* Day and time of a post, with the audience suggestions above and the conflict notice below. */
function SchedulePicker({
  timeZone = "America/Sao_Paulo",
  timeZoneLabel = "Brasília time",
  suggestions = NO_SUGGESTIONS,
  conflicts = NO_CONFLICTS,
  label = "Schedule post",
  ...props
}: SchedulePickerProps) {
  const ids = React.useId()
  const [value, setValue] = useControllableState<ScheduleValue | null>({
    value: props.value,
    defaultValue: props.defaultValue ?? null,
    onChange: props.onValueChange,
  })
  const today = zonedNow(props.now, timeZone).date
  const [month, setMonth] = useSyncedState((value?.date ?? today).slice(0, 7), {
    key: value?.date,
  })
  const [typed, setTyped] = React.useState<string>()
  const selected = value?.time
    ? (suggestions.find((item) => keyOf(item) === keyOf(value)) ?? null)
    : null
  const typedInvalid = !!typed?.trim() && parseTime(typed) === null
  const check = checkSchedule({
    value,
    typedInvalid,
    now: props.now,
    timeZone,
    conflicts,
    suggested: selected !== null,
  })
  const ready = !!value?.date && !!value.time && (check?.allowed ?? true)
  const conflict = check?.tone === "warning"

  return (
    <section
      aria-label={label}
      data-slot="schedule-picker"
      className={cn(
        "w-[300px] rounded-xl bg-popover p-1.5 text-sm text-popover-foreground shadow-popover",
        props.className,
      )}
    >
      <Suggestions
        suggestions={suggestions}
        loading={props.loadingSuggestions}
        selected={selected && keyOf(selected)}
        onPick={(pick) => {
          setTyped(undefined)
          setValue({ date: pick.date, time: pick.time })
          setMonth(pick.date.slice(0, 7))
        }}
      />
      <div className="-mx-1.5 my-1.5 h-px bg-border" />
      <DayPicker
        value={value?.date ?? null}
        month={month}
        onMonthChange={setMonth}
        today={today}
        timeZone={timeZone}
        onPick={(date) => setValue({ date, time: value?.time ?? "" })}
      />
      <div className="flex items-center">
        <TimeField
          value={value?.time ?? ""}
          onChange={(time) =>
            (value || time) && setValue({ date: value?.date ?? today, time })
          }
          invalid={check?.tone === "danger"}
          describedBy={`${ids}-zone ${ids}-message`}
          onTyped={setTyped}
        />
        <span
          id={`${ids}-zone`}
          className="ms-auto pe-2 pt-1.5 text-xs text-muted-foreground"
        >
          {timeZoneLabel}
        </span>
      </div>
      <ScheduleMessage id={`${ids}-message`} check={check} />
      <div className="flex justify-end px-0.5 pt-2.5 pb-0.5">
        <RequestButton
          look="primary"
          disabled={!ready}
          busy={props.scheduling}
          title={ready ? undefined : "Pick a day and time still ahead"}
          onClick={() => value && props.onSchedule?.(value)}
        >
          {conflict ? "Schedule anyway" : (props.submitLabel ?? "Schedule")}
        </RequestButton>
      </div>
    </section>
  )
}

type SchedulePostProps = SchedulePickerProps & {
  open?: boolean
  defaultOpen?: boolean
  /** Scheduling calls `onSchedule` and then asks for `false`. To wait for confirmation, control `open` and pass `scheduling`. */
  onOpenChange?: (open: boolean) => void
  /** The text of the button that opens it: "Schedule", "Send later…". */
  triggerLabel?: string
  /** The request around it is responding: the button turns off, and spins if it was the one chosen. */
  busy?: boolean
  disabled?: boolean
}

/* The picker in a popover opened by the button; scheduling closes the popover. */
function SchedulePost({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  triggerLabel = "Schedule",
  busy,
  disabled,
  onSchedule,
  ...picker
}: SchedulePostProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  return (
    <Popover open={open} onOpenChange={(next) => setOpen(next)}>
      <PopoverTrigger
        disabled={disabled || busy}
        focusableWhenDisabled
        render={
          <RequestButton
            icon={IconCalendarTime}
            busy={busy}
            disabled={disabled}
          />
        }
      >
        {triggerLabel}
      </PopoverTrigger>
      <PopoverContent
        aria-label={picker.label ?? "Schedule post"}
        className="w-auto gap-0 overflow-visible rounded-xl border-0 bg-transparent p-0 shadow-none"
      >
        <SchedulePicker
          {...picker}
          onSchedule={(value) => {
            onSchedule?.(value)
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

type ScheduleActionProps = {
  label: string
  /** With it, the button opens the picker in a popover; without it, it only calls `onSchedule`. */
  picker?: Omit<SchedulePickerProps, "onSchedule">
  onSchedule?: (value?: ScheduleValue) => void
  busy?: boolean
  disabled?: boolean
}

function ScheduleAction({
  label,
  picker,
  onSchedule,
  ...state
}: ScheduleActionProps) {
  if (picker)
    return (
      <SchedulePost
        {...picker}
        {...state}
        triggerLabel={label}
        onSchedule={onSchedule}
      />
    )
  return (
    <RequestButton
      icon={IconCalendarTime}
      {...state}
      onClick={() => onSchedule?.()}
    >
      {label}
    </RequestButton>
  )
}

type ScheduledPostProps = Omit<React.ComponentProps<"div">, "children"> & {
  value: ScheduleValue
  /** The post: "Holiday Kit carousel". */
  title: React.ReactNode
  icon?: Icon
  image?: { src: string; alt: string }
  onEdit?: () => void
  onCancel?: () => void
}

/* What stays on the post after scheduling: the label with the day and time, edit and cancel. */
function ScheduledPost({
  value,
  title,
  icon: Glyph,
  image,
  onEdit,
  onCancel,
  className,
  ...props
}: ScheduledPostProps) {
  const ghost = "h-6 px-1.5 text-[13px]"
  return (
    <div
      data-slot="scheduled-post"
      className={cn(
        "flex min-w-0 items-center gap-3 rounded-xl border border-border bg-card p-2.5 text-sm",
        className,
      )}
      {...props}
    >
      {image && (
        <img
          src={image.src}
          alt={image.alt}
          className="h-12.5 w-10 shrink-0 rounded-md object-cover"
        />
      )}
      <div className="grid min-w-0 justify-items-start gap-1">
        <p className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
          {Glyph && (
            <Glyph
              aria-hidden="true"
              stroke={1.75}
              className="size-3.5 shrink-0"
            />
          )}
          <span className="truncate">{title}</span>
        </p>
        <StatusLabel status="scheduled">
          Scheduled · {formatDay(value.date)}, {value.time}
        </StatusLabel>
        <div className="-ms-1.5 flex gap-0.5">
          {onEdit && (
            <RequestButton look="ghost" className={ghost} onClick={onEdit}>
              Edit<span className="sr-only"> time</span>
            </RequestButton>
          )}
          {onCancel && (
            <RequestButton look="ghost" className={ghost} onClick={onCancel}>
              Cancel<span className="sr-only"> schedule</span>
            </RequestButton>
          )}
        </div>
      </div>
    </div>
  )
}

export type {
  ScheduleActionProps,
  ScheduleConflict,
  ScheduledPostProps,
  SchedulePickerProps,
  SchedulePostProps,
  ScheduleSuggestion,
  ScheduleValue,
}
export { ScheduleAction, ScheduledPost, SchedulePicker, SchedulePost }
