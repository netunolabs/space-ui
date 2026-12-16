import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Radio, RadioGroup } from "@/components/ui/radio-group"

const approvals = [
  { value: "every-post", label: "Ask me before every post" },
  { value: "ads-only", label: "Ask only before ads" },
  { value: "never", label: "Publish without asking" },
]

export default function RadioGroupDemo() {
  return (
    <Field className="max-w-xs">
      <FieldLabel>Approval</FieldLabel>
      <RadioGroup name="approval" defaultValue="ads-only">
        {approvals.map((approval) => (
          // biome-ignore lint/a11y/noLabelWithoutControl: the Radio inside the label is the control
          <label
            key={approval.value}
            className="flex items-center gap-2.5 text-sm"
          >
            <Radio value={approval.value} />
            {approval.label}
          </label>
        ))}
      </RadioGroup>
      <FieldDescription>When the agent needs your OK.</FieldDescription>
    </Field>
  )
}
