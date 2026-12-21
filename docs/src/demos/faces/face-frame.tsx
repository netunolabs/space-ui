import { FaceFrame } from "@/components/ui/faces/face-frame"
import {
  type FaceState,
  rollFaceRecipe,
} from "@/components/ui/faces/face-recipe"

type Agent = { name: string; initials: string; state: FaceState; note: string }

const team: Agent[] = [
  {
    name: "Paid media",
    initials: "PM",
    state: "wait",
    note: "Waiting for your approval",
  },
  {
    name: "Copy editor",
    initials: "CE",
    state: "done",
    note: "Reviewed 3 captions",
  },
  {
    name: "Data export",
    initials: "DE",
    state: "error",
    note: "Lost access to the sheet",
  },
]

export default function FaceFrameDemo() {
  return (
    <ul className="grid w-full max-w-xs gap-3 text-sm">
      {team.map((agent) => (
        <li key={agent.name} className="flex items-center gap-3">
          <FaceFrame
            recipe={rollFaceRecipe("masks", agent.name)}
            state={agent.state}
            size={40}
          >
            <span
              data-slot="face-art"
              className="flex items-center justify-center text-[15px] font-semibold"
            >
              {agent.initials}
            </span>
          </FaceFrame>
          <span>
            <span className="block font-medium">{agent.name}</span>
            <span className="block text-muted-foreground">{agent.note}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}
