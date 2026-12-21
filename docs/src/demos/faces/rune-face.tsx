import {
  type FaceState,
  rollFaceRecipe,
} from "@/components/ui/faces/face-recipe"
import { RuneFace } from "@/components/ui/faces/rune-face"

type Agent = { name: string; state: FaceState; status: string }

const crew: Agent[] = [
  { name: "Trend scout", state: "think", status: "Reading this week's posts" },
  { name: "Ad buyer", state: "work", status: "Splitting the budget" },
  { name: "Replies", state: "speak", status: "Answering a customer" },
  { name: "Reports", state: "done", status: "Monthly report ready" },
]

export default function RuneFaceDemo() {
  return (
    <section
      aria-label="Agents"
      className="grid w-full max-w-md grid-cols-2 gap-2 text-sm"
    >
      {crew.map((agent) => (
        <div key={agent.name} className="rounded-xl border p-3">
          <RuneFace
            recipe={rollFaceRecipe("runes", agent.name)}
            state={agent.state}
            size={40}
          />
          <p className="mt-3 font-medium">{agent.name}</p>
          <p className="truncate text-muted-foreground">{agent.status}</p>
        </div>
      ))}
    </section>
  )
}
