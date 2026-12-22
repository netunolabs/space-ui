import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { createOTPInputController, OTPInput } from "@/components/ui/otp-input"

const RIGHT_CODE = "123456"

export default function OTPInputWrongCode() {
  const [controller] = useState(() => createOTPInputController())
  const [status, setStatus] = useState<"idle" | "wrong" | "right">("idle")

  return (
    <div className="flex w-full max-w-xs flex-col items-start gap-4">
      <Field invalid={status === "wrong"}>
        <FieldLabel>Code (the right one is {RIGHT_CODE})</FieldLabel>
        <OTPInput
          controller={controller}
          onValueChange={() => setStatus("idle")}
          onValueCommit={(code) =>
            setStatus(code === RIGHT_CODE ? "right" : "wrong")
          }
        />
        <FieldError>That code is wrong. Check it and try again.</FieldError>
      </Field>
      <Button
        size="sm"
        variant="outline"
        onClick={() => {
          controller.clear()
          controller.focus()
        }}
      >
        Start over
      </Button>
      {status === "right" && <p className="text-sm">Code accepted.</p>}
    </div>
  )
}
