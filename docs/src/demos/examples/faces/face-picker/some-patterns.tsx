import { useState } from "react"

import {
  FacePicker,
  type FacePickerValue,
} from "@/components/ui/faces/face-picker"

const gallery = ["/scenery/zoroaster-peak.jpg", "/scenery/white-terraces.jpg"]

export default function FacePickerSomePatterns() {
  const [faces, setFaces] = useState<FacePickerValue>({
    style: "runes",
    look: "painting",
  })

  return (
    <FacePicker
      className="w-full max-w-lg"
      value={faces}
      onValueChange={setFaces}
      styles={["runes", "phases", "masks"]}
      paintings={gallery}
    />
  )
}
