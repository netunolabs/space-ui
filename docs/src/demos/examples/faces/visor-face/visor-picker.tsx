import { useState } from "react"

import {
  FACE_PARTS,
  type FacePartValue,
  type FaceRecipeOf,
  faceLabel,
} from "@/components/ui/faces/face-recipe"
import { VisorFace } from "@/components/ui/faces/visor-face"

const researcher: FaceRecipeOf<"visors"> = {
  v: 1,
  style: "visors",
  look: "tile",
  color: "graphite",
  seed: 5,
  helmet: "classic",
  visor: "wide",
  eyes: "high",
}

export default function VisorFaceVisorPicker() {
  const [visor, setVisor] = useState<FacePartValue<"visors", "visor">>("wide")

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5">
      <VisorFace recipe={{ ...researcher, visor }} size={96} />
      <fieldset className="flex flex-wrap justify-center gap-2">
        <legend className="sr-only">Visor</legend>
        {FACE_PARTS.visors.visor.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={visor === option}
            onClick={() => setVisor(option)}
            className="flex w-20 flex-col items-center gap-1.5 rounded-xl border border-transparent p-2 text-xs aria-pressed:border-border aria-pressed:bg-muted"
          >
            <VisorFace
              recipe={{ ...researcher, visor: option }}
              size={36}
              still
            />
            {faceLabel(option)}
          </button>
        ))}
      </fieldset>
    </div>
  )
}
