import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"

const tones = [
  { value: "friendly", label: "Friendly" },
  { value: "expert", label: "Expert" },
  { value: "playful", label: "Playful" },
  { value: "bold", label: "Bold" },
]

export default function SelectDemo() {
  return (
    <Field className="max-w-xs">
      <FieldLabel>Tone of voice</FieldLabel>
      <Select name="tone" defaultValue="friendly">
        <SelectTrigger className="w-full" />
        <SelectContent>
          {tones.map((tone) => (
            <SelectItem key={tone.value} value={tone.value}>
              {tone.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldDescription>The agent writes every caption in it.</FieldDescription>
    </Field>
  )
}
