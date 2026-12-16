"use client"

import { IconCheck, IconMicrophone } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import {
  DatePicker,
  DatePickerContent,
  DatePickerField,
  DatePickerInput,
  DatePickerTrigger,
} from "@/components/ui/date-picker"
import { Input, InputGroup } from "@/components/ui/input"
import { Kbd } from "@/components/ui/kbd"
import { Textarea } from "@/components/ui/textarea"

import { formatCurrency, formatNumber, parseAmount } from "./chat-format"
import { IconAction } from "./icon-action"

type ChoiceOption = { value: string; label: string; description?: string }

type QuestionField = {
  id: string
  label: string
  type: "money" | "date" | "number"
  description?: string
  placeholder?: string
  /** Minimum and maximum: a number for amounts and numbers, an ISO date for dates. */
  min?: number | string
  max?: number | string
  required?: boolean
  /** A custom error, such as "Meta Ads requires at least $6.00 a day". */
  validate?: (value: string) => string | undefined
}

type QuestionAnswer = {
  choices?: string[]
  other?: string
  text?: string
  fields?: Record<string, string>
}

/* The value of "Other…" among the choices; the text goes in `other`. */
const OTHER_CHOICE = "__other"

const textField =
  "max-h-40 min-h-20 resize-none bg-background pr-10 dark:bg-background"

function Indicator({ square, on }: { square: boolean; on: boolean }) {
  return (
    <span
      aria-hidden="true"
      data-on={on || undefined}
      className={cn(
        "mt-0.5 grid size-4 shrink-0 place-items-center bg-background inset-ring inset-ring-input group-data-dense/options:mt-px",
        square ? "rounded-[5px]" : "rounded-full",
        "data-on:bg-foreground data-on:inset-ring-0",
      )}
    >
      <IconCheck
        stroke={2.5}
        className={cn("size-3 text-background", !on && "opacity-0")}
      />
    </span>
  )
}

type OptionListProps = {
  options: ChoiceOption[]
  multiple: boolean
  selected: string[]
  otherLabel?: string
  onToggle: (value: string) => void
  /** The compact density: 13px, shorter rows and no Kbd (the keys still work). */
  dense?: boolean
}

/* Keys 1 to 9 belong to the component; here they only show in the Kbd and in `aria-keyshortcuts`. */
function OptionList({
  options,
  multiple,
  selected,
  otherLabel,
  onToggle,
  dense,
}: OptionListProps) {
  const all = otherLabel
    ? [...options, { value: OTHER_CHOICE, label: otherLabel }]
    : options
  return (
    <div
      data-slot="choice-options"
      data-dense={dense || undefined}
      className="group/options mt-2 grid gap-1 data-dense:mt-1.5 data-dense:gap-0.5"
    >
      {all.map((option, index) => {
        const on = selected.includes(option.value)
        const key = index < 9 ? String(index + 1) : undefined
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={on}
            aria-keyshortcuts={key}
            data-value={option.value}
            onClick={() => onToggle(option.value)}
            className="flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left outline-none group-data-dense/options:gap-2 group-data-dense/options:px-2 group-data-dense/options:py-[5px] hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring disabled:opacity-50 disabled:hover:bg-transparent aria-pressed:bg-state-active aria-pressed:hover:bg-state-active"
          >
            <Indicator square={multiple} on={on} />
            <span className="grid min-w-0 flex-1">
              <span className="text-sm leading-5 text-foreground group-data-dense/options:text-[13px] group-data-dense/options:leading-[18px]">
                {option.label}
              </span>
              {"description" in option && option.description && (
                <span className="text-[13px] leading-[18px] text-muted-foreground">
                  {option.description}
                </span>
              )}
            </span>
            {key && !dense && <Kbd aria-hidden="true">{key}</Kbd>}
          </button>
        )
      })}
    </div>
  )
}

type FreeTextProps = {
  value: string
  label: string
  placeholder?: string
  onChange: (value: string) => void
  onDictate?: () => void
  autoFocus?: boolean
}

function FreeText({
  value,
  label,
  placeholder = "Write your answer…",
  onChange,
  onDictate,
  autoFocus,
}: FreeTextProps) {
  const field = React.useRef<HTMLTextAreaElement>(null)
  React.useEffect(() => {
    if (autoFocus) field.current?.focus()
  }, [autoFocus])
  return (
    <div className="relative mt-2">
      <Textarea
        ref={field}
        rows={2}
        value={value}
        aria-label={label}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={cn(textField, !onDictate && "pr-3")}
      />
      {onDictate && (
        <IconAction
          label="Dictate answer"
          icon={IconMicrophone}
          size="xs"
          onClick={onDictate}
          className="absolute right-1.5 bottom-1.5"
        />
      )}
    </div>
  )
}

function dateError(value: string, field: QuestionField) {
  if (typeof field.min === "string" && value < field.min)
    return "Pick a date on or after the given day"
  if (typeof field.max === "string" && value > field.max)
    return "Pick a date on or before the given day"
  return undefined
}

/* en-US format only: the comma groups by 3 and the point marks the decimals; "-5" and "1,5" do not become 5 and 15. */
const AMOUNT_FORMAT = /^(?:\$\s*)?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?$/

const readAmount = (value: string) =>
  AMOUNT_FORMAT.test(value.trim()) ? parseAmount(value) : Number.NaN

function amountError(value: string, field: QuestionField) {
  const amount = readAmount(value)
  if (Number.isNaN(amount))
    return field.type === "money"
      ? "Use numbers only, such as 1,200.00"
      : "Use numbers only"
  const show = (n: number) =>
    field.type === "money" ? formatCurrency(n) : formatNumber(n)
  if (typeof field.min === "number" && amount < field.min)
    return `Use at least ${show(field.min)}`
  if (typeof field.max === "number" && amount > field.max)
    return `Use at most ${show(field.max)}`
  return undefined
}

/* "1,200" becomes "1,200.00" in the value; the date stays as it came. */
function normalizeField(field: QuestionField, value: string) {
  const amount = readAmount(value)
  if (field.type === "date" || Number.isNaN(amount)) return value
  return field.type === "money"
    ? formatCurrency(amount).replace("$", "")
    : formatNumber(amount)
}

/* Empty is not an error here: required only disables sending. */
function fieldError(field: QuestionField, value = "") {
  const trimmed = value.trim()
  if (!trimmed) return undefined
  const own = field.validate?.(trimmed)
  if (own) return own
  return field.type === "date"
    ? dateError(trimmed, field)
    : amountError(trimmed, field)
}

type FieldControlProps = {
  field: QuestionField
  value: string
  ids: { label: string; describedBy?: string }
  invalid: boolean
  onChange: (value: string) => void
}

function FieldControl({
  field,
  value,
  ids,
  invalid,
  onChange,
}: FieldControlProps) {
  const aria = {
    "aria-labelledby": ids.label,
    "aria-describedby": ids.describedBy,
    "aria-invalid": invalid || undefined,
  }
  if (field.type === "date")
    return (
      <DatePicker
        value={value || null}
        onValueChange={(next) => onChange(typeof next === "string" ? next : "")}
        min={typeof field.min === "string" ? field.min : undefined}
        max={typeof field.max === "string" ? field.max : undefined}
      >
        <DatePickerField className="bg-background dark:bg-background">
          <DatePickerInput {...aria} />
          <DatePickerTrigger aria-label={`Open calendar: ${field.label}`} />
        </DatePickerField>
        <DatePickerContent />
      </DatePicker>
    )
  const money = field.type === "money"
  const input = (
    <Input
      value={value}
      inputMode={money ? "decimal" : "numeric"}
      autoComplete="off"
      placeholder={field.placeholder ?? (money ? "0.00" : undefined)}
      onChange={(event) => onChange(event.target.value)}
      onBlur={() => {
        const clean = normalizeField(field, value)
        if (clean !== value) onChange(clean)
      }}
      className="tabular-nums dark:bg-background"
      {...aria}
    />
  )
  if (!money) return <div className="rounded-lg bg-background">{input}</div>
  return (
    <InputGroup className="bg-background ps-3 dark:bg-background">
      <span aria-hidden="true" className="text-sm text-muted-foreground">
        $
      </span>
      {input}
    </InputGroup>
  )
}

type FieldListProps = {
  fields: QuestionField[]
  values: Record<string, string>
  onChange: (id: string, value: string) => void
  /** The `id` of the visible question, which names a field on its own. */
  promptId?: string
}

/* A single field: the visible question is the label, and the field name comes along for screen readers only. */
function FieldList({ fields, values, onChange, promptId }: FieldListProps) {
  const id = React.useId()
  const single = fields.length === 1
  return (
    <div
      data-slot="choice-fields"
      className={cn(
        "mt-2.5 grid gap-3",
        single ? "grid-cols-[minmax(0,280px)]" : "grid-cols-1 sm:grid-cols-3",
      )}
    >
      {fields.map((field) => {
        const value = values[field.id] ?? ""
        const error = fieldError(field, value)
        const base = `${id}-${field.id}`
        const describedBy =
          [field.description && `${base}-hint`, error && `${base}-error`]
            .filter(Boolean)
            .join(" ") || undefined
        return (
          <div key={field.id} className="grid content-start gap-1">
            <span
              id={`${base}-label`}
              className={cn(
                "text-sm leading-5 font-medium text-foreground",
                single && "sr-only",
              )}
            >
              {field.label}
            </span>
            <FieldControl
              field={field}
              value={value}
              ids={{
                label: [single && promptId, `${base}-label`]
                  .filter(Boolean)
                  .join(" "),
                describedBy,
              }}
              invalid={error !== undefined}
              onChange={(next) => onChange(field.id, next)}
            />
            {field.description && (
              <p
                id={`${base}-hint`}
                className="text-[13px] leading-[18px] text-muted-foreground"
              >
                {field.description}
              </p>
            )}
            {error && (
              <p
                id={`${base}-error`}
                className="text-xs text-status-danger-text"
              >
                {error}
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}

export type { ChoiceOption, QuestionAnswer, QuestionField }
export {
  FieldList,
  FreeText,
  fieldError,
  normalizeField,
  OptionList,
  OTHER_CHOICE,
}
