import { rollFaceRecipe } from "@/components/ui/faces/face-recipe"
import { PlanetFace } from "@/components/ui/faces/planet-face"

const agents = ["Paid media", "Community", "Copy editor", "Results"]

export default function PlanetFaceDemo() {
  return (
    <ul className="grid grid-cols-2 gap-6 text-center text-sm sm:grid-cols-4">
      {agents.map((name) => (
        <li key={name} className="grid justify-items-center gap-2">
          <PlanetFace
            recipe={rollFaceRecipe("planets", name, { look: "free" })}
            size={56}
          />
          {name}
        </li>
      ))}
    </ul>
  )
}
