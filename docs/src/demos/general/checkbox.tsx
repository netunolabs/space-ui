import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"

export default function CheckboxDemo() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-5">
      <Field>
        <Checkbox defaultChecked />
        <FieldLabel>Share to Stories too</FieldLabel>
        <FieldDescription>
          The post shows in your Stories for 24 hours.
        </FieldDescription>
      </Field>
      <Field>
        <Checkbox />
        <FieldLabel>Turn off comments</FieldLabel>
      </Field>
      <Field disabled>
        <Checkbox />
        <FieldLabel>Pin to your profile</FieldLabel>
        <FieldDescription>Only Reels can be pinned.</FieldDescription>
      </Field>
    </div>
  )
}
