import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export default function InputStates() {
  return (
    <div className="grid w-full max-w-xs gap-6">
      <Field>
        <FieldLabel>Ad account ID</FieldLabel>
        <Input readOnly defaultValue="act_208144710093" />
        <FieldDescription>
          Read-only: you can select and copy it, and the form still sends it.
        </FieldDescription>
      </Field>
      <Field disabled>
        <FieldLabel>Daily budget</FieldLabel>
        <Input defaultValue="$120.00" />
        <FieldDescription>
          Locked while the campaign is in review.
        </FieldDescription>
      </Field>
    </div>
  )
}
