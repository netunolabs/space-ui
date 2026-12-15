import { useState } from "react"

import { Checkbox, CheckboxGroup } from "@/components/ui/checkbox"
import { Field, FieldLabel } from "@/components/ui/field"

const placements = [
  { value: "feed", label: "Feed" },
  { value: "stories", label: "Stories" },
  { value: "reels", label: "Reels" },
  { value: "explore", label: "Explore" },
]

export default function CheckboxParent() {
  const [selected, setSelected] = useState(["feed", "reels"])

  return (
    <div className="flex flex-col gap-4">
      <CheckboxGroup
        aria-label="Placements"
        value={selected}
        onValueChange={setSelected}
        allValues={placements.map((placement) => placement.value)}
      >
        <Field>
          <Checkbox parent />
          <FieldLabel>All placements</FieldLabel>
        </Field>
        {placements.map((placement) => (
          <Field key={placement.value} className="ps-6">
            <Checkbox value={placement.value} />
            <FieldLabel>{placement.label}</FieldLabel>
          </Field>
        ))}
      </CheckboxGroup>
      <p className="text-sm text-muted-foreground">
        {selected.length} of {placements.length} placements
      </p>
    </div>
  )
}
