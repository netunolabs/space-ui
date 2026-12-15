import { useState } from "react"

import {
  DatePicker,
  DatePickerCalendar,
  DatePickerContent,
  DatePickerField,
  DatePickerInput,
  DatePickerTrigger,
} from "@/components/ui/date-picker"
import { FieldLegend, FieldSet } from "@/components/ui/field"

export default function DatePickerRange() {
  const [field, setField] = useState<HTMLDivElement | null>(null)

  return (
    <FieldSet className="w-full max-w-xs gap-2">
      <FieldLegend className="text-sm">Campaign dates</FieldLegend>
      <DatePicker
        mode="range"
        months={2}
        pageBy="page"
        maxDays={60}
        startName="starts"
        endName="ends"
      >
        <DatePickerField ref={setField}>
          <DatePickerInput aria-label="Start date" />
          <span aria-hidden="true" className="text-muted-foreground">
            –
          </span>
          <DatePickerInput end aria-label="End date" />
          <DatePickerTrigger />
        </DatePickerField>
        <DatePickerContent anchor={field}>
          <DatePickerCalendar months={2} />
        </DatePickerContent>
      </DatePicker>
    </FieldSet>
  )
}
