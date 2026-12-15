"use client"

import {
  IconCalendar,
  IconChevronLeft,
  IconChevronRight,
} from "@tabler/icons-react"
import * as DP from "@ui-sdk/react/date-picker"
import { cn } from "cn"
import * as React from "react"

import { partClass } from "@/lib/part-class"

/* Hoje ganha um ponto Aurora e o número não muda de cor: Aurora sobre branco não
   passa em contraste de texto. */

type Picked = {
  value: DP.DatePickerValue
  mode?: DP.DatePickerMode
  locale: string
}

const PickedContext = React.createContext<Picked | null>(null)

const longDate: Intl.DateTimeFormatOptions = {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
}

function spoken(date: string, locale: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString(locale, longDate)
}

/* O nome padrão do ui-sdk é em inglês ("Choose date"): aqui ele é em pt-BR e segue dizendo a data escolhida. */
function triggerLabel(picked: Picked | null) {
  const range = picked?.mode === "range"
  const label = range ? "Escolher datas" : "Escolher data"
  const value = picked?.value
  if (!picked || value == null) return label
  if (Array.isArray(value))
    return `${label}, ${spoken(value[0], picked.locale)} a ${spoken(value[1], picked.locale)}`
  return `${label}, ${spoken(value, picked.locale)}`
}

function DatePicker({
  locale = "pt-BR",
  value,
  defaultValue,
  onValueChange,
  mode,
  ...props
}: React.ComponentProps<typeof DP.DatePicker>) {
  const [own, setOwn] = React.useState<DP.DatePickerValue>(defaultValue ?? null)
  const picked = React.useMemo(
    () => ({ value: value === undefined ? own : value, mode, locale }),
    [value, own, mode, locale],
  )
  return (
    <PickedContext.Provider value={picked}>
      <DP.DatePicker
        locale={locale}
        mode={mode}
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next, details) => {
          onValueChange?.(next, details)
          if (!details.canceled) setOwn(next)
        }}
        {...props}
      />
    </PickedContext.Provider>
  )
}

/* A caixa que junta o(s) input(s) e o botão do calendário. */
function DatePickerField({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="date-picker-field"
      className={cn(
        "flex h-9 w-full min-w-0 items-center gap-1 rounded-lg border border-input bg-background ps-3 pe-1 text-sm shadow-xs transition-[color,box-shadow]",
        "focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring",
        "has-data-invalid:border-destructive has-data-invalid:ring-destructive/20",
        "has-data-disabled:pointer-events-none has-data-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  )
}

function DatePickerInput({
  className,
  ...props
}: React.ComponentProps<typeof DP.DatePickerInput>) {
  return (
    <DP.DatePickerInput
      className={partClass(
        "w-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground data-invalid:text-status-danger-text",
        className,
      )}
      {...props}
    />
  )
}

function DatePickerTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DP.DatePickerTrigger>) {
  const picked = React.useContext(PickedContext)
  return (
    <DP.DatePickerTrigger
      aria-label={triggerLabel(picked)}
      className={partClass(
        "inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring data-open:bg-accent data-open:text-accent-foreground [&_svg]:size-4",
        className,
      )}
      {...props}
    >
      {children ?? <IconCalendar aria-hidden="true" />}
    </DP.DatePickerTrigger>
  )
}

function DatePickerHint({
  className,
  ...props
}: React.ComponentProps<typeof DP.DatePickerHint>) {
  return (
    <DP.DatePickerHint
      className={partClass("text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

function DatePickerContent({
  className,
  children,
  sideOffset = 6,
  align = "start",
  ...props
}: React.ComponentProps<typeof DP.DatePickerContent>) {
  const picked = React.useContext(PickedContext)
  return (
    <DP.DatePickerContent
      aria-label={picked?.mode === "range" ? "Escolher datas" : "Escolher data"}
      sideOffset={sideOffset}
      align={align}
      className={partClass(
        "z-50 flex origin-(--transform-origin) gap-3 rounded-xl border bg-popover p-3 text-popover-foreground shadow-md outline-none transition-[opacity,scale] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      {children ?? <DatePickerCalendar />}
    </DP.DatePickerContent>
  )
}

/* `compact` cabe num popover de 300px com outras peças; `neutral` tira a Aurora: escolhido em `--foreground`, o dia atual com anel. */
type CalendarSize = "default" | "compact"
type CalendarVariant = "default" | "neutral"

const stepBase =
  "inline-flex items-center justify-center rounded-md outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring data-disabled:pointer-events-none data-disabled:opacity-30"

const stepSize: Record<CalendarSize, string> = {
  default:
    "size-7 text-muted-foreground hover:text-accent-foreground [&_svg]:size-4",
  compact: "size-6 text-icon hover:text-foreground [&_svg]:size-3.5",
}

const dayBase = cn(
  "relative cursor-default p-0 text-center tabular-nums outline-none",
  "hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring",
  "data-outside:text-muted-foreground/60",
  "data-unavailable:text-muted-foreground data-unavailable:line-through",
  "data-disabled:pointer-events-none",
  "data-preview:bg-accent data-preview:text-accent-foreground",
  "data-range-middle:bg-accent data-range-middle:text-accent-foreground",
  "data-range-middle:data-selected:bg-accent data-range-middle:data-selected:text-accent-foreground",
)

/* No compacto as colunas têm folga, então cada dia de um intervalo é uma pílula, sem a faixa contínua. */
const daySize: Record<CalendarSize, string> = {
  default: cn(
    "size-9 rounded-md text-sm",
    "data-preview:rounded-none data-range-middle:rounded-none",
    "data-range-start:rounded-s-md data-range-start:rounded-e-none data-range-end:rounded-s-none data-range-end:rounded-e-md data-range-start:data-range-end:rounded-md",
  ),
  compact: "size-8 rounded-lg text-[13px]",
}

const dayVariant: Record<CalendarVariant, string> = {
  default: cn(
    "hover:text-accent-foreground data-disabled:opacity-30",
    "data-today:after:absolute data-today:after:bottom-1 data-today:after:left-1/2 data-today:after:size-1 data-today:after:-translate-x-1/2 data-today:after:rounded-full data-today:after:bg-primary",
    "data-selected:bg-primary data-selected:text-primary-foreground data-selected:hover:bg-primary/90",
    "data-today:data-selected:after:bg-primary-foreground",
  ),
  neutral: cn(
    "data-disabled:text-faint-foreground",
    "data-today:not-data-selected:inset-ring data-today:inset-ring-input",
    "data-selected:bg-foreground data-selected:text-background data-selected:hover:bg-foreground",
  ),
}

const gridSize: Record<CalendarSize, string> = {
  default: "border-collapse",
  compact: "mx-auto border-separate border-spacing-x-2 border-spacing-y-0.5",
}

const weekdaySize: Record<CalendarSize, string> = {
  default: "size-9 text-xs font-normal text-muted-foreground",
  compact: "h-5.5 w-8 text-[11px] font-normal text-faint-foreground",
}

type CalendarLook = { size: CalendarSize; variant: CalendarVariant }

function CalendarMonth({
  offset,
  size,
  variant,
}: CalendarLook & { offset: number }) {
  const day = cn(dayBase, daySize[size], dayVariant[variant])
  return (
    <DP.CalendarGrid offset={offset} className={gridSize[size]}>
      <DP.CalendarWeekdays>
        {(index) => (
          <DP.CalendarWeekday index={index} className={weekdaySize[size]} />
        )}
      </DP.CalendarWeekdays>
      <DP.CalendarWeeks>
        {(cell) => <DP.CalendarDay value={cell.date} className={day} />}
      </DP.CalendarWeeks>
    </DP.CalendarGrid>
  )
}

function CalendarHeader({ size }: { size: CalendarSize }) {
  const compact = size === "compact"
  const step = cn(stepBase, stepSize[size])
  const stroke = compact ? 1.75 : undefined
  const previous = (
    <DP.CalendarPrevious className={step} aria-label="Mês anterior">
      <IconChevronLeft
        aria-hidden="true"
        stroke={stroke}
        className="rtl:rotate-180"
      />
    </DP.CalendarPrevious>
  )
  const next = (
    <DP.CalendarNext className={step} aria-label="Próximo mês">
      <IconChevronRight
        aria-hidden="true"
        stroke={stroke}
        className="rtl:rotate-180"
      />
    </DP.CalendarNext>
  )
  if (compact)
    return (
      <div className="flex items-center gap-1 px-1.5 pt-1 pb-0.5">
        {/* Em minúscula, como o mês se escreve em português: o compacto não tem título. */}
        <DP.CalendarHeading className="flex-1 text-[13px] leading-5 font-normal" />
        {previous}
        {next}
      </div>
    )
  return (
    <div className="flex items-center justify-between gap-2">
      {previous}
      {/* Só a primeira letra: `capitalize` daria "Novembro De 2026". */}
      <DP.CalendarHeading className="text-sm font-medium first-letter:uppercase" />
      {next}
    </div>
  )
}

/*
  O calendário estilizado. `months` precisa bater com o `months` do
  DatePicker: cada mês é uma grade, e a segunda grade usa `offset={1}`.
*/
function DatePickerCalendar({
  months = 1,
  size = "default",
  variant = "default",
  className,
}: {
  months?: number
  size?: CalendarSize
  variant?: CalendarVariant
  className?: string
}) {
  return (
    <div
      data-size={size}
      data-variant={variant}
      className={cn(
        "flex flex-col",
        size === "compact" ? "px-0.5" : "gap-2",
        className,
      )}
    >
      <CalendarHeader size={size} />
      <div className="flex gap-4">
        {Array.from({ length: months }, (_, offset) => (
          <CalendarMonth
            key={offset}
            offset={offset}
            size={size}
            variant={variant}
          />
        ))}
      </div>
    </div>
  )
}

function DatePickerPreset({
  className,
  ...props
}: React.ComponentProps<typeof DP.DatePickerPreset>) {
  return (
    <DP.DatePickerPreset
      className={partClass(
        "rounded-md px-2 py-1.5 text-start text-sm outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring data-disabled:opacity-50 data-selected:bg-accent data-selected:font-medium data-selected:text-accent-foreground",
        className,
      )}
      {...props}
    />
  )
}

function DatePickerClear({
  className,
  ...props
}: React.ComponentProps<typeof DP.DatePickerClear>) {
  return (
    <DP.DatePickerClear
      className={partClass(
        "inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring data-empty:hidden [&_svg]:size-4",
        className,
      )}
      {...props}
    />
  )
}

export {
  DatePicker,
  DatePickerCalendar,
  DatePickerClear,
  DatePickerContent,
  DatePickerField,
  DatePickerHint,
  DatePickerInput,
  DatePickerPreset,
  DatePickerTrigger,
}
