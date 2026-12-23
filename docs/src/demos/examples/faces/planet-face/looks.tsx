import type { FaceRecipeOf } from "@/components/ui/faces/face-recipe"
import { PlanetFace } from "@/components/ui/faces/planet-face"

const community: FaceRecipeOf<"planets"> = {
  v: 1,
  style: "planets",
  look: "tile",
  color: "mars",
  shade: "crescent",
  craters: "trio",
  seed: 3,
}

const looks = [
  { look: "tile", text: "On a tile" },
  { look: "free", text: "A circle" },
  { look: "square", text: "A square" },
] as const

export default function PlanetFaceLooks() {
  return (
    <ul className="flex gap-8 text-center text-sm">
      {looks.map(({ look, text }) => (
        <li key={look} className="grid justify-items-center gap-2">
          <PlanetFace recipe={{ ...community, look }} size={56} />
          {text}
        </li>
      ))}
    </ul>
  )
}
