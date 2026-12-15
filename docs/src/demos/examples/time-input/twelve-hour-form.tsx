import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { TimeInput } from "@/components/ui/time-input"

export default function TimeInputTwelveHourForm() {
  const [sent, setSent] = useState<string | null>(null)

  return (
    <form
      className="flex flex-col items-start gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        setSent(String(new FormData(event.currentTarget).get("sendAt")))
      }}
    >
      <Field className="w-fit">
        <FieldLabel>Newsletter goes out at</FieldLabel>
        <TimeInput
          name="sendAt"
          required
          locale="en-US"
          hourCycle={12}
          defaultValue="18:45"
        />
        <FieldError match="valueMissing">Choose a send time.</FieldError>
      </Field>
      <Button type="submit" size="sm">
        Schedule newsletter
      </Button>
      {sent && (
        <output className="text-xs text-muted-foreground">
          The form sent <code>sendAt={sent}</code>
        </output>
      )}
    </form>
  )
}
