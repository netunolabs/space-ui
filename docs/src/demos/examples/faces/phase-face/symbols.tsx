import {
  FACE_PARTS,
  type FaceRecipeOf,
  faceLabel,
} from "@/components/ui/faces/face-recipe"
import { PhaseFace } from "@/components/ui/faces/phase-face"

const draft: FaceRecipeOf<"phases"> = {
  v: 1,
  style: "phases",
  look: "soft",
  color: "uranus",
  seed: 3,
  symbol: "half-light",
  angle: -40,
  variant: 0,
}

export default function PhaseFaceSymbols() {
  return (
    <ul
      aria-label="Symbols"
      className="grid grid-cols-5 gap-x-4 gap-y-5 text-center text-xs text-muted-foreground"
    >
      {FACE_PARTS.phases.symbol.map((symbol) => (
        <li key={symbol} className="grid justify-items-center gap-2">
          <PhaseFace recipe={{ ...draft, symbol }} size={48} still />
          {faceLabel(symbol)}
        </li>
      ))}
    </ul>
  )
}
