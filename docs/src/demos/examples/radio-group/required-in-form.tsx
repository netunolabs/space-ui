import { type SubmitEvent, useState } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { RadioGroup, RadioOption } from "@/components/ui/radio-group"

const days = ["Monday", "Wednesday", "Friday"]

export default function RadioGroupRequiredInForm() {
  const [day, setDay] = useState("")

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setDay(String(data.get("report-day")))
  }

  return (
    <form onSubmit={submit} className="flex w-full max-w-sm flex-col gap-4">
      <Field>
        <FieldLabel>Send the weekly report on</FieldLabel>
        <RadioGroup name="report-day" required className="grid-cols-3 gap-1">
          {days.map((name) => (
            <RadioOption
              key={name}
              value={name.toLowerCase()}
              indicator={false}
              className="justify-center border"
            >
              {name}
            </RadioOption>
          ))}
        </RadioGroup>
        <FieldError>Pick a day for the report.</FieldError>
      </Field>
      <Button type="submit" className="self-start">
        Save schedule
      </Button>
      {day && (
        <p className="text-sm text-muted-foreground">
          Submitted report-day = {day}
        </p>
      )}
    </form>
  )
}
