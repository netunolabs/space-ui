import { useState } from "react"

import { Face, rollFaceRecipe } from "@/components/ui/faces/face"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export default function FaceFromTheName() {
  const [name, setName] = useState("Comments")
  const faces = [
    rollFaceRecipe("masks", name),
    rollFaceRecipe("phases", name),
    rollFaceRecipe("people", name),
    rollFaceRecipe("visors", name),
  ]

  return (
    <div className="grid w-full max-w-xs gap-5">
      <Field>
        <FieldLabel>Agent name</FieldLabel>
        <Input value={name} onChange={(event) => setName(event.target.value)} />
      </Field>
      <div className="flex justify-between">
        {faces.map((face) => (
          <Face key={face.style} recipe={face} size={56} />
        ))}
      </div>
    </div>
  )
}
