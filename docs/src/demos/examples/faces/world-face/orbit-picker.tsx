import { useState } from "react"

import {
  FACE_PARTS,
  type FacePartValue,
  type FaceRecipeOf,
  faceLabel,
} from "@/components/ui/faces/face-recipe"
import { WorldFace } from "@/components/ui/faces/world-face"

type Orbit = FacePartValue<"worlds", "orbit">

const calendar: FaceRecipeOf<"worlds"> = {
  v: 1,
  style: "worlds",
  look: "tile",
  color: "uranus",
  seed: 3,
  shape: "round",
  terrain: "cap",
  orbit: "none",
  eyes: "round",
}

export default function WorldFaceOrbitPicker() {
  const [orbit, setOrbit] = useState<Orbit>("one-moon")

  return (
    <div className="grid w-full max-w-sm justify-items-center gap-4">
      <WorldFace recipe={{ ...calendar, orbit }} size={96} />
      <fieldset className="grid w-full grid-cols-5 gap-1">
        <legend className="sr-only">Orbit</legend>
        {FACE_PARTS.worlds.orbit.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === orbit}
            onClick={() => setOrbit(option)}
            className="grid justify-items-center gap-1 rounded-lg p-1.5 text-xs text-muted-foreground aria-pressed:bg-muted aria-pressed:text-foreground"
          >
            <WorldFace
              recipe={{ ...calendar, orbit: option }}
              size={40}
              still
            />
            {faceLabel(option)}
          </button>
        ))}
      </fieldset>
    </div>
  )
}
