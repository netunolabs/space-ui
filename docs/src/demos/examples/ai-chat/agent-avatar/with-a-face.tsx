import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import type { StatusTone } from "@/components/ui/ai-chat/status-dot"
import {
  Face,
  type FaceRecipe,
  type FaceState,
} from "@/components/ui/faces/face"

type Agent = {
  name: string
  activity: string
  face: FaceRecipe
  state: FaceState
  status: StatusTone
}

const agents: Agent[] = [
  {
    name: "Paid media",
    activity: "Reading the Holiday Kit campaigns",
    face: {
      v: 1,
      style: "masks",
      look: "soft",
      color: "tide",
      seed: 3,
      shape: "shield",
      facet: "side",
      eyes: "slit",
    },
    state: "work",
    status: "info",
  },
  {
    name: "Community manager",
    activity: "Waiting for your approval",
    face: {
      v: 1,
      style: "masks",
      look: "soft",
      color: "uranus",
      seed: 7,
      shape: "arch",
      facet: "top",
      eyes: "visor",
    },
    state: "idle",
    status: "warning",
  },
  {
    name: "Copy editor",
    activity: "Reviewed 3 captions",
    face: {
      v: 1,
      style: "masks",
      look: "soft",
      color: "aurora",
      seed: 12,
      shape: "drop",
      facet: "none",
      eyes: "odd",
    },
    state: "idle",
    status: "success",
  },
]

export default function AgentAvatarWithAFace() {
  return (
    <ul className="grid w-full max-w-sm gap-1 text-sm">
      {agents.map((agent) => (
        <li key={agent.name} className="flex items-center gap-3 px-3 py-2">
          <AgentAvatar
            size={32}
            status={agent.status}
            pulse={agent.state === "work"}
            face={<Face recipe={agent.face} state={agent.state} size={32} />}
          />
          <div className="min-w-0">
            <p className="font-medium">{agent.name}</p>
            <p className="truncate text-muted-foreground">{agent.activity}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
