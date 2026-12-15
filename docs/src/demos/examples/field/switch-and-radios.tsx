import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { RadioGroup, RadioOption } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"

export default function FieldSwitchAndRadios() {
  return (
    <FieldGroup className="max-w-sm">
      <Field>
        <Switch defaultChecked />
        <FieldLabel>Answer comments on my own</FieldLabel>
        <FieldDescription>
          The agent replies to simple questions without asking you first.
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Reply tone</FieldLabel>
        <RadioGroup defaultValue="friendly" className="gap-1">
          <RadioOption value="friendly">Friendly, with emoji</RadioOption>
          <RadioOption value="neutral">Neutral</RadioOption>
          <RadioOption value="formal">Formal</RadioOption>
        </RadioGroup>
      </Field>
    </FieldGroup>
  )
}
