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
  /** As sugestões ainda vêm: linhas vazias no lugar, e o calendário já funciona. */
  loadingSuggestions?: boolean
  /** Agora, para saber o que já passou. */
  now: string | Date | number
  /** O fuso da conta. Fica escrito embaixo da hora, sempre. */
  timeZone?: string
  timeZoneLabel?: string
  /** Os outros posts marcados: cair na mesma hora pede confirmação. */
  conflicts?: ScheduleConflict[]
  onSchedule?: (value: ScheduleValue) => void
  /** O agendamento está indo: o botão gira. */
  scheduling?: boolean
  submitLabel?: string
  label?: string
  className?: string
}

/* Aceita "18h" ou "18:00". O texto só vale (e só é conferido) ao sair do campo ou no Enter; inválido, fica com o erro. */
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
        Hora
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

/* Dia e hora de um post, com as sugestões do público em cima e o aviso de conflito embaixo. */
function SchedulePicker({
  timeZone = "America/Sao_Paulo",
  timeZoneLabel = "Horário de Brasília",
  suggestions = NO_SUGGESTIONS,
  conflicts = NO_CONFLICTS,
  label = "Agendar publicação",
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
          title={
            ready
              ? undefined
              : "Escolha um dia e um horário que ainda não passou"
          }
          onClick={() => value && props.onSchedule?.(value)}
        >
          {conflict ? "Agendar mesmo assim" : (props.submitLabel ?? "Agendar")}
        </RequestButton>
      </div>
    </section>
  )
}

type SchedulePostProps = SchedulePickerProps & {
  open?: boolean
  defaultOpen?: boolean
  /** Agendar chama o `onSchedule` e logo pede `false`. Para esperar a confirmação, controle o `open` e passe o `scheduling`. */
  onOpenChange?: (open: boolean) => void
  /** O texto do botão que abre: "Agendar", "Enviar depois…". */
  triggerLabel?: string
  /** O pedido em volta está respondendo: o botão desliga, e gira se foi ele o escolhido. */
  busy?: boolean
  disabled?: boolean
}

/* O seletor num popover a partir do botão; agendar fecha o popover. */
function SchedulePost({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  triggerLabel = "Agendar",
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
        aria-label={picker.label ?? "Agendar publicação"}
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
  /** Com ele, o botão abre o seletor num popover; sem ele, só chama o `onSchedule`. */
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
  /** O post: "Carrossel do Kit Natal". */
  title: React.ReactNode
  icon?: Icon
  image?: { src: string; alt: string }
  onEdit?: () => void
  onCancel?: () => void
}

/* O que fica no post depois de agendar: a etiqueta com o dia e a hora, editar e cancelar. */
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
          Agendado · {formatDay(value.date)}, {value.time}
        </StatusLabel>
        <div className="-ms-1.5 flex gap-0.5">
          {onEdit && (
            <RequestButton look="ghost" className={ghost} onClick={onEdit}>
              Editar<span className="sr-only"> horário</span>
            </RequestButton>
          )}
          {onCancel && (
            <RequestButton look="ghost" className={ghost} onClick={onCancel}>
              Cancelar<span className="sr-only"> agendamento</span>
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
