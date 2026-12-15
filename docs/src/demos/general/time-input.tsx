import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { TimeInput } from "@/components/ui/time-input"

export default function TimeInputPublish() {
  return (
    <Field className="w-fit">
      <FieldLabel>Publish at</FieldLabel>
      <TimeInput name="publishAt" defaultValue="18:30" />
      <FieldDescription>
        Brasília time, when your followers are most active.
      </FieldDescription>
    </Field>
  )
}
