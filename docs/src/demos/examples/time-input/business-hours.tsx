import { useState } from "react"

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { TimeInput } from "@/components/ui/time-input"

const OPENS = "08:00"
const CLOSES = "20:00"

export default function TimeInputBusinessHours() {
  const [time, setTime] = useState<string | null>("21:15")
  const outside = time !== null && (time < OPENS || time > CLOSES)

  return (
    <Field className="w-fit" invalid={outside}>
      <FieldLabel>Auto-reply to DMs at</FieldLabel>
      <TimeInput
        min={OPENS}
        max={CLOSES}
        value={time}
        onValueChange={setTime}
      />
      <FieldDescription>
        Support answers from {OPENS} to {CLOSES}.
      </FieldDescription>
      <FieldError match={outside}>Pick a time inside support hours.</FieldError>
    </Field>
  )
}
