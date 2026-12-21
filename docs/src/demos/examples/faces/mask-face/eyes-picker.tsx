import { useState } from "react"

import {
  FACE_PARTS,
  type FacePartValue,
  type FaceRecipeOf,
  faceLabel,
} from "@/components/ui/faces/face-recipe"
import { MaskFace } from "@/components/ui/faces/mask-face"

type Eyes = FacePartValue<"masks", "eyes">

const editor: FaceRecipeOf<"masks"> = {
  v: 1,
  style: "masks",
  look: "soft",
  color: "uranus",
  seed: 3,
  shape: "shield",
  facet: "side",
  eyes: "slit",
}

export default function MaskFaceEyesPicker() {
  const [eyes, setEyes] = useState<Eyes>(editor.eyes)

  return (
    <div className="grid justify-items-center gap-4">
      <MaskFace recipe={{ ...editor, eyes }} state="speak" size={80} />
      <fieldset className="flex flex-wrap justify-center gap-1">
        <legend className="sr-only">Eyes</legend>
        {FACE_PARTS.masks.eyes.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === eyes}
            onClick={() => setEyes(option)}
            className="grid w-16 justify-items-center gap-1 rounded-xl p-1.5 text-xs text-muted-foreground hover:bg-accent aria-pressed:bg-accent aria-pressed:text-accent-foreground"
          >
            <MaskFace recipe={{ ...editor, eyes: option }} size={40} still />
            {faceLabel(option)}
          </button>
        ))}
      </fieldset>
    </div>
  )
}
