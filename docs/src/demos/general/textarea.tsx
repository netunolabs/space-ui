import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"

export default function TextareaBrief() {
  return (
    <Field className="max-w-md">
      <FieldLabel>Campaign brief</FieldLabel>
      <Textarea
        autoResize
        name="brief"
        placeholder="Who is the campaign for, and what should it sell?"
        defaultValue="Holiday kit for first-time buyers in São Paulo. Lead with the free gift wrapping and the two-day delivery."
      />
      <FieldDescription>
        The agent reads the brief before it drafts posts and ads.
      </FieldDescription>
    </Field>
  )
}
