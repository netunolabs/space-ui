import { cn } from "cn"
import { useState } from "react"

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"

const BIO_LIMIT = 150

export default function TextareaCharacterLimit() {
  const [bio, setBio] = useState(
    "Handmade ceramics from Minas Gerais. New pieces every Friday at 6pm.",
  )
  const left = BIO_LIMIT - bio.length

  return (
    <Field className="max-w-sm">
      <FieldLabel>Instagram bio</FieldLabel>
      <Textarea
        rows={3}
        maxLength={BIO_LIMIT}
        value={bio}
        onValueChange={setBio}
      />
      <FieldDescription
        className={cn("tabular-nums", left <= 20 && "text-status-warning-text")}
      >
        {left} of {BIO_LIMIT} characters left
      </FieldDescription>
    </Field>
  )
}
