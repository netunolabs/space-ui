import type { FaceRecipeOf } from "@/components/ui/faces/face-recipe"
import { WorldFace } from "@/components/ui/faces/world-face"

const worlds: { caption: string; recipe: FaceRecipeOf<"worlds"> }[] = [
  {
    caption: "Asteroid with craters",
    recipe: {
      v: 1,
      style: "worlds",
      look: "free",
      color: "mars",
      seed: 8,
      shape: "asteroid",
      terrain: "craters",
      orbit: "none",
      eyes: "lid",
    },
  },
  {
    caption: "Flat world, storm and thin ring",
    recipe: {
      v: 1,
      style: "worlds",
      look: "free",
      color: "nebula",
      seed: 4,
      shape: "flat",
      terrain: "storm",
      orbit: "thin-ring",
      eyes: "pill",
    },
  },
  {
    caption: "Dunes and two moons",
    recipe: {
      v: 1,
      style: "worlds",
      look: "free",
      color: "tide",
      seed: 9,
      shape: "round",
      terrain: "dunes",
      orbit: "two-moons",
      eyes: "wide",
    },
  },
]

export default function WorldFaceByHand() {
  return (
    <div className="grid w-full max-w-md grid-cols-3 gap-4 text-center text-xs text-muted-foreground">
      {worlds.map(({ caption, recipe }) => (
        <figure key={caption} className="grid justify-items-center gap-2">
          <WorldFace recipe={recipe} size={80} />
          <figcaption>{caption}</figcaption>
        </figure>
      ))}
    </div>
  )
}
