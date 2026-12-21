import { useState } from "react"

import {
  type FaceHue,
  type FaceRecipe,
  rollFaceRecipe,
} from "@/components/ui/faces/face"
import { FaceCreator } from "@/components/ui/faces/face-creator"

const brandHues: FaceHue[] = ["uranus", "tide", "aurora"]

export default function FaceCreatorOnePattern() {
  const [face, setFace] = useState<FaceRecipe>(() =>
    rollFaceRecipe("people", "Reports", { hues: brandHues }),
  )

  return (
    <FaceCreator
      className="max-w-4xl"
      value={face}
      onValueChange={setFace}
      styles={["people"]}
      hues={brandHues}
      seed="Reports"
    />
  )
}
