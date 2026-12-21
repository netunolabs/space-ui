import { useState } from "react"

import {
  FacePicker,
  type FacePickerValue,
} from "@/components/ui/faces/face-picker"

export default function FacePickerDemo() {
  const [faces, setFaces] = useState<FacePickerValue>({
    style: "masks",
    look: "soft",
  })

  return (
    <FacePicker
      className="w-full max-w-lg"
      value={faces}
      onValueChange={setFaces}
    />
  )
}
