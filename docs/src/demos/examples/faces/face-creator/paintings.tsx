import { useState } from "react"

import { type FaceRecipe, faceSamples } from "@/components/ui/faces/face"
import { FaceCreator } from "@/components/ui/faces/face-creator"

const gallery = [
  "/scenery/kanab-canyon.jpg",
  "/scenery/pink-terraces.jpg",
  "/scenery/sierra-nevada.jpg",
  "/scenery/natural-arch.jpg",
  "/scenery/calm-sea.jpg",
  "/scenery/twilight.jpg",
]

export default function FaceCreatorPaintings() {
  const [face, setFace] = useState<FaceRecipe>({
    ...faceSamples("runes")[3],
    look: "painting",
    painting: 2,
  })

  return (
    <FaceCreator
      className="max-w-4xl"
      value={face}
      onValueChange={setFace}
      styles={["runes", "masks", "phases"]}
      paintings={gallery}
      seed="Calendar"
    />
  )
}
