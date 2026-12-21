import {
  type FaceState,
  rollFaceRecipe,
} from "@/components/ui/faces/face-recipe"
import { PersonFace } from "@/components/ui/faces/person-face"

const agents: { name: string; state: FaceState; status: string }[] = [
  { name: "Community manager", state: "wait", status: "Waiting for you" },
  { name: "Paid media", state: "work", status: "Comparing 3 ads" },
  { name: "Copy editor", state: "speak", status: "Replying" },
  { name: "Topic research", state: "done", status: "Report ready" },
  { name: "Data export", state: "error", status: "Export failed" },
  { name: "Budget control", state: "pause", status: "Paused" },
]

export default function PersonFaceAgentList() {
  return (
    <ul aria-label="Agents" className="grid w-full max-w-sm gap-0.5 text-sm">
      {agents.map((agent) => (
        <li
          key={agent.name}
          className="flex h-9 items-center gap-2.5 rounded-lg px-2.5"
        >
          <PersonFace
            recipe={rollFaceRecipe("people", agent.name)}
            state={agent.state}
            size={24}
          />
          <span className="flex-1 truncate font-medium">{agent.name}</span>
          <span className="text-muted-foreground">{agent.status}</span>
        </li>
      ))}
    </ul>
  )
}
