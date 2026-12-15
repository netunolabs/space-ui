import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export default function InputCampaignName() {
  return (
    <Field className="max-w-sm">
      <FieldLabel>Campaign name</FieldLabel>
      <Input placeholder="Summer sale 2027" autoComplete="off" />
      <FieldDescription>
        Shown in reports and on the campaign list. Only your team sees it.
      </FieldDescription>
    </Field>
  )
}
