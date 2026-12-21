import {
  type FaceState,
  rollFaceRecipe,
} from "@/components/ui/faces/face-recipe"
import { PhaseFace } from "@/components/ui/faces/phase-face"

const team: { name: string; state: FaceState; doing: string }[] = [
  { name: "Paid media", state: "work", doing: "Moving the budget to ad 3" },
  { name: "Topic research", state: "think", doing: "Reading 40 new comments" },
  { name: "Copy editor", state: "wait", doing: "Waiting for your review" },
  { name: "Content", state: "done", doing: "Scheduled 6 posts" },
]

export default function PhaseFaceDemo() {
  return (
    <ul aria-label="Team" className="grid w-full max-w-xs gap-3">
      {team.map((agent) => (
        <li key={agent.name} className="flex items-center gap-3">
          <PhaseFace
            recipe={rollFaceRecipe("phases", agent.name)}
            state={agent.state}
            size={36}
          />
          <div className="min-w-0 text-sm">
            <p className="font-medium">{agent.name}</p>
            <p className="truncate text-muted-foreground">{agent.doing}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
