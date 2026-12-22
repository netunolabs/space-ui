import { useState } from "react"

import { AutoHeight } from "@/components/ui/auto-height"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { OTPInput } from "@/components/ui/otp-input"

export default function AutoHeightDialogSteps() {
  const [step, setStep] = useState<"details" | "code">("details")

  return (
    <Dialog onOpenChange={(open) => open && setStep("details")}>
      <DialogTrigger render={<Button variant="outline" />}>
        Verify domain owner
      </DialogTrigger>
      <DialogContent className="max-w-sm">
        <AutoHeight>
          {step === "details" ? (
            <form
              className="flex flex-col gap-4"
              onSubmit={(event) => {
                event.preventDefault()
                setStep("code")
              }}
            >
              <DialogTitle>Who owns the domain?</DialogTitle>
              <DialogDescription>
                We send a code to this person.
              </DialogDescription>
              <Field name="name">
                <FieldLabel>Name</FieldLabel>
                <Input />
              </Field>
              <Field name="email">
                <FieldLabel>Email</FieldLabel>
                <Input type="email" defaultValue="marina@example.com" />
              </Field>
              <Button type="submit">Send code</Button>
            </form>
          ) : (
            <div className="flex flex-col gap-4">
              <DialogTitle>Enter the code</DialogTitle>
              <DialogDescription>It is valid for 5 minutes.</DialogDescription>
              <OTPInput autoFocus aria-label="Verification code" />
            </div>
          )}
        </AutoHeight>
      </DialogContent>
    </Dialog>
  )
}
