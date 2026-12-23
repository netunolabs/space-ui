import type { FaceRecipeOf } from "@/components/ui/faces/face-recipe"
import { OrbFace } from "@/components/ui/faces/orb-face"

const community: FaceRecipeOf<"orbs"> = {
  v: 1,
  style: "orbs",
  look: "free",
  color: "mars",
  second: "saturn",
  third: "nebula",
  seed: 21,
}

const recent: { name: string; recipe: FaceRecipeOf<"orbs"> }[] = [
  {
    name: "Paid media",
    recipe: { ...community, color: "tide", second: "uranus", seed: 4 },
  },
  {
    name: "Topic research",
    recipe: { ...community, color: "uranus", third: "tide", seed: 9 },
  },
]

export default function OrbFaceLooks() {
  return (
    <div className="grid w-full max-w-sm gap-6 rounded-xl border p-6 text-sm">
      <div className="grid justify-items-center gap-3 text-center">
        <OrbFace recipe={community} size={72} />
        <p className="font-medium">What should we answer on the Reel today?</p>
      </div>
      <ul aria-label="Other agents" className="grid gap-1 border-t pt-4">
        {recent.map((agent) => (
          <li key={agent.name} className="flex h-8 items-center gap-2">
            <OrbFace recipe={{ ...agent.recipe, look: "square" }} size={20} />
            {agent.name}
          </li>
        ))}
      </ul>
    </div>
  )
}
