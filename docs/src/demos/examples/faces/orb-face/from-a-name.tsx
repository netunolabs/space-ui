import { useState } from "react"

import { rollFaceRecipe } from "@/components/ui/faces/face-recipe"
import { OrbFace } from "@/components/ui/faces/orb-face"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export default function OrbFaceFromAName() {
  const [name, setName] = useState("Budget control")

  return (
    <div className="flex w-full max-w-sm items-center gap-4">
      <OrbFace recipe={rollFaceRecipe("orbs", name)} size={64} />
      <Field className="flex-1">
        <FieldLabel>Agent name</FieldLabel>
        <Input value={name} onValueChange={setName} />
        <FieldDescription>
          The same name always gives the same orb.
        </FieldDescription>
      </Field>
    </div>
  )
}
