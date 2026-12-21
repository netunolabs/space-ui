import type { FaceRecipeOf, FaceState } from "@/components/ui/faces/face-recipe"
import { WorldFace } from "@/components/ui/faces/world-face"

type Agent = {
  name: string
  activity: string
  state: FaceState
  recipe: FaceRecipeOf<"worlds">
}

const world = (
  color: FaceRecipeOf<"worlds">["color"],
  seed: number,
): FaceRecipeOf<"worlds"> => ({
  v: 1,
  style: "worlds",
  look: "tile",
  color,
  seed,
  shape: "round",
  terrain: "craters",
  orbit: "none",
  eyes: "pill",
})

const team: Agent[] = [
  {
    name: "Paid media",
    activity: "Moving budget to the best ad",
    state: "work",
    recipe: { ...world("tide", 2), terrain: "ocean", orbit: "one-moon" },
  },
  {
    name: "Community manager",
    activity: "Waiting for you to approve 3 replies",
    state: "wait",
    recipe: { ...world("uranus", 7), shape: "double", eyes: "tall" },
  },
  {
    name: "Reports",
    activity: "Sent the weekly report",
    state: "done",
    recipe: { ...world("saturn", 4), terrain: "bands", orbit: "thin-ring" },
  },
  {
    name: "Data export",
    activity: "Could not reach the ad account",
    state: "error",
    recipe: { ...world("mars", 8), shape: "asteroid", eyes: "lid" },
  },
]

export default function WorldFaceAgentStates() {
  return (
    <ul className="grid w-full max-w-sm gap-3 text-sm">
      {team.map((agent) => (
        <li key={agent.name} className="flex items-center gap-3">
          <WorldFace recipe={agent.recipe} state={agent.state} size={40} />
          <span className="min-w-0">
            <span className="block font-medium">{agent.name}</span>
            <span className="block truncate text-muted-foreground">
              {agent.activity}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}
