import { IconX } from "@tabler/icons-react"
import { useState } from "react"

import {
  DatePicker,
  DatePickerCalendar,
  DatePickerClear,
  DatePickerContent,
  DatePickerField,
  DatePickerInput,
  DatePickerPreset,
  DatePickerTrigger,
} from "@/components/ui/date-picker"
import { Field, FieldLabel } from "@/components/ui/field"

const isoDate = (date: Date) => date.toLocaleDateString("en-CA")

function inDays(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return isoDate(date)
}

const shortcuts = [
  { label: "Today", days: 0 },
  { label: "Tomorrow", days: 1 },
  { label: "In a week", days: 7 },
  { label: "In two weeks", days: 14 },
]

export default function DatePickerPresets() {
  const [date, setDate] = useState<string | null>(null)

  return (
    <div className="flex w-full max-w-60 flex-col gap-2">
      <Field>
        <FieldLabel>Send the report on</FieldLabel>
        <DatePicker
          value={date}
          onValueChange={(next) =>
            setDate(typeof next === "string" ? next : null)
          }
        >
          <DatePickerField>
            <DatePickerInput />
            <DatePickerClear aria-label="Clear date">
              <IconX aria-hidden="true" />
            </DatePickerClear>
            <DatePickerTrigger />
          </DatePickerField>
          <DatePickerContent>
            <div className="flex w-32 flex-col gap-0.5 border-e pe-3">
              {shortcuts.map((shortcut) => (
                <DatePickerPreset
                  key={shortcut.label}
                  value={inDays(shortcut.days)}
                >
                  {shortcut.label}
                </DatePickerPreset>
              ))}
            </div>
            <DatePickerCalendar />
          </DatePickerContent>
        </DatePicker>
      </Field>
      <p className="font-mono text-xs text-muted-foreground">
        value: {JSON.stringify(date)}
      </p>
    </div>
  )
}
