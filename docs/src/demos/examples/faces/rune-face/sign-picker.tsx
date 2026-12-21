import { useState } from "react"

import {
  FACE_PARTS,
  type FaceRecipeOf,
  RUNE_COUNT,
} from "@/components/ui/faces/face-recipe"
import { RuneFace, RuneGlyph } from "@/components/ui/faces/rune-face"

const scout: FaceRecipeOf<"runes"> = {
  v: 1,
  style: "runes",
  look: "color",
  color: "nebula",
  seed: 8,
  sign: 41,
}

export default function RuneFaceSignPicker() {
  const [sign, setSign] = useState(scout.sign)

  return (
    <div className="grid w-full max-w-sm gap-4">
      <div className="flex items-center gap-3 text-sm">
        <RuneFace recipe={{ ...scout, sign }} state="think" size={56} />
        <p>
          <span className="block font-medium">Trend scout</span>
          <span className="text-muted-foreground">
            Sign {sign + 1} of {RUNE_COUNT}
          </span>
        </p>
      </div>
      <ul
        aria-label="Signs"
        className="grid max-h-52 grid-cols-8 gap-1 overflow-y-auto rounded-xl bg-muted p-2"
      >
        {FACE_PARTS.runes.sign.map((option) => (
          <li key={option}>
            <button
              type="button"
              aria-label={`Sign ${option + 1}`}
              aria-pressed={option === sign}
              onClick={() => setSign(option)}
              className="aspect-square w-full rounded-lg p-1 hover:bg-background aria-pressed:bg-foreground aria-pressed:text-background"
            >
              <RuneGlyph sign={option} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
