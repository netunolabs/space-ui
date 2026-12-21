import {
  parseFaceRecipe,
  rollFaceRecipe,
} from "@/components/ui/faces/face-recipe"
import { PhaseFace } from "@/components/ui/faces/phase-face"

type Agent = { id: string; name: string; face?: unknown }

const agents: Agent[] = [
  {
    id: "budget",
    name: "Budget control",
    face: {
      v: 1,
      style: "phases",
      look: "soft",
      color: "uranus",
      seed: 14,
      symbol: "orbit",
      angle: 0,
      variant: 0,
    },
  },
  { id: "export", name: "Data export", face: { v: 2, style: "phases" } },
  { id: "copy", name: "Copy editor" },
]

function faceOf(agent: Agent) {
  const saved = parseFaceRecipe(agent.face)
  if (saved?.style === "phases") return { recipe: saved, from: "Saved face" }
  return { recipe: rollFaceRecipe("phases", agent.name), from: "From the name" }
}

export default function PhaseFaceSavedRecipe() {
  return (
    <ul aria-label="Agents" className="grid w-full max-w-xs divide-y text-sm">
      {agents.map((agent) => {
        const { recipe, from } = faceOf(agent)
        return (
          <li key={agent.id} className="flex h-11 items-center gap-2.5">
            <PhaseFace recipe={recipe} size={24} />
            <span className="font-medium">{agent.name}</span>
            <span className="ms-auto text-xs text-muted-foreground">
              {from}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
