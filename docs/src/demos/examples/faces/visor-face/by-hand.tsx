import type { FaceRecipeOf } from "@/components/ui/faces/face-recipe"
import { VisorFace } from "@/components/ui/faces/visor-face"

const helmets: Record<string, FaceRecipeOf<"visors">> = {
  "Cube with a square window": {
    v: 1,
    style: "visors",
    look: "free",
    color: "saturn",
    seed: 2,
    helmet: "cube",
    visor: "square",
    eyes: "dots",
  },
  "Wide helmet, slit visor": {
    v: 1,
    style: "visors",
    look: "free",
    color: "uranus",
    seed: 7,
    helmet: "wide",
    visor: "slit",
    eyes: "lidded",
  },
  "Capsule with a porthole": {
    v: 1,
    style: "visors",
    look: "free",
    color: "aurora",
    seed: 4,
    helmet: "capsule",
    visor: "porthole",
    eyes: "thin",
  },
}

export default function VisorFaceByHand() {
  return (
    <ul className="flex flex-wrap justify-center gap-6 text-center text-xs text-muted-foreground">
      {Object.entries(helmets).map(([caption, recipe]) => (
        <li key={caption} className="grid w-28 justify-items-center gap-2">
          <VisorFace recipe={recipe} size={80} />
          {caption}
        </li>
      ))}
    </ul>
  )
}
