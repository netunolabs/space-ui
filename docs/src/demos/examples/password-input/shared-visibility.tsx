import { useState } from "react"

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { PasswordInput } from "@/components/ui/password-input"

export default function PasswordInputSharedVisibility() {
  const [visible, setVisible] = useState(false)
  const [first, setFirst] = useState("")
  const [second, setSecond] = useState("")
  const mismatch = second !== "" && first !== second

  return (
    <div className="grid w-full max-w-xs gap-5">
      <Field>
        <FieldLabel>New password</FieldLabel>
        <PasswordInput
          autoComplete="new-password"
          visible={visible}
          onVisibleChange={setVisible}
          value={first}
          onValueChange={setFirst}
        />
      </Field>
      <Field>
        <FieldLabel>Repeat the password</FieldLabel>
        <PasswordInput
          autoComplete="new-password"
          visible={visible}
          onVisibleChange={setVisible}
          value={second}
          onValueChange={setSecond}
        />
        <FieldDescription>
          {mismatch
            ? "The two passwords are different."
            : "Either eye shows or hides both fields."}
        </FieldDescription>
      </Field>
    </div>
  )
}
