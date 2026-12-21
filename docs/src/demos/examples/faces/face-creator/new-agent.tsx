import { useState } from "react"

import { type FaceRecipe, rollFaceRecipe } from "@/components/ui/faces/face"
import { FaceCreator } from "@/components/ui/faces/face-creator"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

const workspaceStyle = "phases"

export default function FaceCreatorNewAgent() {
  const [name, setName] = useState("Content")
  const [picked, setPicked] = useState<FaceRecipe>()
  const face = picked ?? rollFaceRecipe(workspaceStyle, name)

  return (
    <div className="grid w-full max-w-4xl gap-8">
      <Field className="max-w-xs">
        <FieldLabel>Agent name</FieldLabel>
        <Input value={name} onChange={(event) => setName(event.target.value)} />
        <FieldDescription>
          {picked
            ? "The face is yours now and no longer follows the name."
            : "The face comes from the name until you pick something."}
        </FieldDescription>
      </Field>
      <FaceCreator value={face} onValueChange={setPicked} seed={name} />
    </div>
  )
}
