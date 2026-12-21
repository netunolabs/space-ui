import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  FacePicker,
  type FacePickerValue,
} from "@/components/ui/faces/face-picker"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"

export default function FacePickerWorkspaceSettings() {
  const [saved, setSaved] = useState<FacePickerValue>({
    style: "people",
    look: "soft",
  })
  const [draft, setDraft] = useState(saved)
  const changed = draft.style !== saved.style || draft.look !== saved.look

  return (
    <form
      className="grid w-full max-w-lg gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        setSaved(draft)
      }}
    >
      <Field>
        <FieldLabel>Agent faces</FieldLabel>
        <FacePicker
          value={draft}
          onValueChange={setDraft}
          styles={["people", "masks", "orbs", "visors"]}
        />
        <FieldDescription>
          New agents get a face in this pattern. The ones you have keep theirs.
        </FieldDescription>
      </Field>
      <Button
        type="submit"
        className="justify-self-start"
        disabled={!changed}
        focusableWhenDisabled
      >
        Save
      </Button>
    </form>
  )
}
