import { createInputController } from "@ui-sdk/react/textarea"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"

export default function TextareaReadOnly() {
  const [caption] = useState(createInputController)
  const [locked, setLocked] = useState(true)

  function unlock() {
    setLocked(false)
    caption.focus()
  }

  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3">
      <Field>
        <FieldLabel>Caption</FieldLabel>
        <Textarea
          autoResize
          readOnly={locked}
          controller={caption}
          defaultValue="Our summer drop is here: linen shirts in five colors, made in Ceará. Tap the link in bio before Sunday."
        />
        <FieldDescription>
          {locked
            ? "Waiting for the client's approval. You can still select and copy it."
            : "Editing. The client will see the new version."}
        </FieldDescription>
      </Field>
      {locked && (
        <Button variant="outline" size="sm" onClick={unlock}>
          Edit anyway
        </Button>
      )}
    </div>
  )
}
