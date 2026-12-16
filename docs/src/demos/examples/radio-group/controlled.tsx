import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Radio, RadioGroup } from "@/components/ui/radio-group"

const tones = [
  { value: "warm", label: "Warm and casual" },
  { value: "expert", label: "Expert and precise" },
  { value: "playful", label: "Playful, with emoji" },
]

export default function RadioGroupControlled() {
  const [tone, setTone] = useState<string | null>("expert")
  const chosen = tones.find((option) => option.value === tone)

  return (
    <div className="flex w-full max-w-xs flex-col gap-4">
      <Field>
        <FieldLabel>Reply tone</FieldLabel>
        <RadioGroup value={tone} onValueChange={setTone}>
          {tones.map((option) => (
            // biome-ignore lint/a11y/noLabelWithoutControl: the Radio inside the label is the control
            <label
              key={option.value}
              className="flex items-center gap-2.5 text-sm"
            >
              <Radio value={option.value} />
              {option.label}
            </label>
          ))}
        </RadioGroup>
      </Field>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={() => setTone("warm")}>
          Use the brand default
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setTone(null)}>
          Clear
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        {chosen
          ? `Replies sound ${chosen.label.toLowerCase()}.`
          : "No tone set: replies follow the post."}
      </p>
    </div>
  )
}
