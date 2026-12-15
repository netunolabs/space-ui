import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/ui/password-input"

export default function PasswordInputSignIn() {
  const [account, setAccount] = useState("")

  return (
    <form
      className="flex w-full max-w-xs flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        setAccount(String(new FormData(event.currentTarget).get("email")))
      }}
    >
      <Field name="email">
        <FieldLabel>Email</FieldLabel>
        <Input type="email" autoComplete="username" required />
        <FieldError match="valueMissing">Enter your email.</FieldError>
      </Field>
      <Field name="password">
        <FieldLabel>Password</FieldLabel>
        <PasswordInput required />
        <FieldError match="valueMissing">Enter your password.</FieldError>
      </Field>
      <Button type="submit">Sign in</Button>
      {account && (
        <p className="text-sm text-muted-foreground">Signed in as {account}</p>
      )}
    </form>
  )
}
