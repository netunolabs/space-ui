import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { TimeInput } from "@/components/ui/time-input"

const suggestions = [
  { label: "Morning", time: "09:00" },
  { label: "Lunch", time: "12:30" },
  { label: "Evening", time: "19:00" },
]

export default function TimeInputPresets() {
  const [time, setTime] = useState<string | null>("12:30")

  return (
    <div className="flex flex-col items-start gap-3">
      <Field className="w-fit">
        <FieldLabel>Story goes live at</FieldLabel>
        <TimeInput value={time} onValueChange={setTime} />
      </Field>
      <fieldset className="flex gap-2">
        <legend className="sr-only">Suggested times</legend>
        {suggestions.map((suggestion) => (
          <Button
            key={suggestion.time}
            size="xs"
            variant={time === suggestion.time ? "secondary" : "outline"}
            aria-pressed={time === suggestion.time}
            onClick={() => setTime(suggestion.time)}
          >
            {suggestion.label}
          </Button>
        ))}
      </fieldset>
      <p className="text-xs text-muted-foreground">
        In your state: <code>{time === null ? "null" : `"${time}"`}</code>
      </p>
    </div>
  )
}
