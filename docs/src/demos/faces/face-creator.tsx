import { useState } from "react"

import { type FaceRecipe, rollFaceRecipe } from "@/components/ui/faces/face"
import { FaceCreator } from "@/components/ui/faces/face-creator"

export default function FaceCreatorDemo() {
  const [face, setFace] = useState<FaceRecipe>(() =>
    rollFaceRecipe("masks", "Content"),
  )

  return (
    <FaceCreator
      className="max-w-4xl"
      value={face}
      onValueChange={setFace}
      seed="Content"
    />
  )
}
