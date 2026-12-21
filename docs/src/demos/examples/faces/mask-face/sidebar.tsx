import {
  type FaceState,
  rollFaceRecipe,
} from "@/components/ui/faces/face-recipe"
import { MaskFace } from "@/components/ui/faces/mask-face"

const agents: { name: string; state: FaceState; status?: string }[] = [
  { name: "Content", state: "work", status: "working" },
  { name: "Ads", state: "wait", status: "needs you" },
  { name: "Comments", state: "idle" },
  { name: "Reports", state: "done", status: "done" },
  { name: "Calendar", state: "pause", status: "paused" },
]

export default function MaskFaceSidebar() {
  return (
    <nav
      aria-label="Agents"
      className="w-60 rounded-xl bg-sidebar p-2 text-sm [--face-ring:var(--sidebar)]"
    >
      <ul className="grid gap-0.5">
        {agents.map((agent) => (
          <li
            key={agent.name}
            className="flex h-8 items-center gap-2.5 rounded-md px-2 font-medium"
          >
            <MaskFace
              recipe={rollFaceRecipe("masks", agent.name)}
              state={agent.state}
              size={20}
            />
            <span className="flex-1 truncate">{agent.name}</span>
            {agent.status && (
              <span className="text-xs font-normal text-muted-foreground">
                {agent.status}
              </span>
            )}
          </li>
        ))}
      </ul>
    </nav>
  )
}
