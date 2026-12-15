import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  DatePicker,
  DatePickerContent,
  DatePickerField,
  DatePickerInput,
  DatePickerTrigger,
} from "@/components/ui/date-picker"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"

const DAY = 24 * 60 * 60 * 1000
const isoDate = (time: number) => new Date(time).toLocaleDateString("en-CA")

export default function DatePickerInAForm() {
  const [launch, setLaunch] = useState("")

  return (
    <form
      className="flex w-full max-w-60 flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        setLaunch(String(new FormData(event.currentTarget).get("launch")))
      }}
      onReset={() => setLaunch("")}
    >
      <Field>
        <FieldLabel>Launch date</FieldLabel>
        <DatePicker
          name="launch"
          required
          min={isoDate(Date.now())}
          max={isoDate(Date.now() + 90 * DAY)}
          unavailable={[{ weekday: [0, 6] }]}
        >
          <DatePickerField>
            <DatePickerInput />
            <DatePickerTrigger />
          </DatePickerField>
          <DatePickerContent />
        </DatePicker>
        <FieldDescription>A weekday in the next 90 days.</FieldDescription>
        <FieldError />
      </Field>
      <div className="flex gap-2">
        <Button type="submit">Schedule</Button>
        <Button type="reset" variant="ghost">
          Reset
        </Button>
      </div>
      {launch && <output className="text-sm">launch: {launch}</output>}
    </form>
  )
}
