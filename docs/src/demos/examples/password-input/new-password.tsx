import { IconCircle, IconCircleCheckFilled } from "@tabler/icons-react"
import { cn } from "cn"
import { useState } from "react"

import { Field, FieldLabel } from "@/components/ui/field"
import { PasswordInput } from "@/components/ui/password-input"

const requirements = [
  { text: "12 characters or more", met: (value: string) => value.length >= 12 },
  { text: "At least one number", met: (value: string) => /\d/.test(value) },
  {
    text: "At least one symbol, such as ! or #",
    met: (value: string) => /[^a-zA-Z0-9\s]/.test(value),
  },
]

export default function PasswordInputNewPassword() {
  const [password, setPassword] = useState("")

  return (
    <Field name="new-password" className="max-w-xs">
      <FieldLabel>New password</FieldLabel>
      <PasswordInput
        autoComplete="new-password"
        value={password}
        onValueChange={setPassword}
      />
      <ul aria-label="Requirements" className="flex flex-col gap-1.5 text-sm">
        {requirements.map(({ text, met }) => {
          const done = met(password)
          const Mark = done ? IconCircleCheckFilled : IconCircle
          return (
            <li
              key={text}
              className={cn(
                "flex items-center gap-2",
                done ? "text-status-success-text" : "text-muted-foreground",
              )}
            >
              <Mark aria-hidden="true" className="size-4 shrink-0" />
              <span className="sr-only">{done ? "Done: " : "Missing: "}</span>
              {text}
            </li>
          )
        })}
      </ul>
    </Field>
  )
}
