import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"

export default function SwitchDemo() {
  return (
    <Field className="max-w-sm">
      <Switch name="auto-reply" defaultChecked />
      <FieldLabel>Reply to comments</FieldLabel>
      <FieldDescription>
        The agent answers questions on your posts within minutes, in your
        brand’s voice.
      </FieldDescription>
    </Field>
  )
}
