import { useState } from "react"

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { OTPInput } from "@/components/ui/otp-input"

export default function OTPInputDemo() {
  const [code, setCode] = useState("")

  return (
    <Field name="code" className="max-w-xs">
      <FieldLabel>Verification code</FieldLabel>
      <OTPInput onValueChange={() => setCode("")} onValueCommit={setCode} />
      <FieldDescription>
        {code ? `Checking ${code}` : "We sent it to marina@example.com."}
      </FieldDescription>
    </Field>
  )
}
