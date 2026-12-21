import type {
  FaceHue,
  FacePartValue,
  FaceState,
} from "@/components/ui/faces/face-recipe"
import { NativeFace } from "@/components/ui/faces/native-face"

type Card = {
  agent: string
  creature: FacePartValue<"natives", "creature">
  color: FaceHue
  state: FaceState
  status: string
}

const board: Card[] = [
  {
    agent: "Content",
    creature: "arch",
    color: "mars",
    state: "work",
    status: "Drafting 5 posts for the launch",
  },
  {
    agent: "Comments",
    creature: "balancer",
    color: "nebula",
    state: "speak",
    status: "Replying to a customer",
  },
  {
    agent: "Ads",
    creature: "iceberg",
    color: "uranus",
    state: "wait",
    status: "Needs you to approve a budget",
  },
  {
    agent: "Data export",
    creature: "volcano",
    color: "graphite",
    state: "error",
    status: "Lost access to the ad account",
  },
]

export default function NativeFaceStatusBoard() {
  return (
    <div className="grid w-full max-w-md grid-cols-2 gap-3 text-sm">
      {board.map(({ agent, creature, color, state, status }, seed) => (
        <article
          key={agent}
          className="grid content-start justify-items-start gap-2 rounded-xl border p-3"
        >
          <NativeFace
            recipe={{
              v: 1,
              style: "natives",
              look: "tile",
              color,
              seed,
              creature,
            }}
            state={state}
            size={48}
          />
          <h4 className="font-medium">{agent}</h4>
          <p className="text-muted-foreground">{status}</p>
        </article>
      ))}
    </div>
  )
}
