import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export default function FieldDemo() {
  const [email, setEmail] = useState("")

  return (
    <form
      className="flex w-full max-w-xs flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        setEmail(String(new FormData(event.currentTarget).get("email")))
      }}
    >
      <Field name="email">
        <FieldLabel>Report email</FieldLabel>
        <Input type="email" required placeholder="ana@example.com" />
        <FieldDescription>The weekly results go here.</FieldDescription>
        <FieldError match="valueMissing">Enter an email address.</FieldError>
        <FieldError match="typeMismatch">
          Enter an email such as ana@example.com.
        </FieldError>
      </Field>
      <Button type="submit" className="self-start">
        Save
      </Button>
      {email && (
        <p className="text-sm text-muted-foreground">Reports go to {email}.</p>
      )}
    </form>
  )
}
