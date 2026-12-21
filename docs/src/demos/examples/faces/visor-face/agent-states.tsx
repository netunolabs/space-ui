import type { FaceRecipeOf, FaceState } from "@/components/ui/faces/face-recipe"
import { VisorFace } from "@/components/ui/faces/visor-face"

type Crew = Pick<FaceRecipeOf<"visors">, "color" | "helmet" | "visor" | "eyes">

const crew: { name: string; status: string; state: FaceState; face: Crew }[] = [
  {
    name: "Newsletter",
    status: "Drafting the subject line",
    state: "think",
    face: { color: "nebula", helmet: "wide", visor: "wide", eyes: "wide" },
  },
  {
    name: "Inbox",
    status: "Needs your answer on 2 refunds",
    state: "wait",
    face: { color: "tide", helmet: "round", visor: "porthole", eyes: "round" },
  },
  {
    name: "Scheduler",
    status: "Published 5 posts",
    state: "done",
    face: { color: "saturn", helmet: "cube", visor: "square", eyes: "dots" },
  },
  {
    name: "Ad sync",
    status: "The ad account rejected the token",
    state: "error",
    face: { color: "mars", helmet: "capsule", visor: "wide", eyes: "high" },
  },
]

export default function VisorFaceAgentStates() {
  return (
    <div className="grid w-full max-w-md grid-cols-2 gap-3 text-sm">
      {crew.map(({ name, status, state, face }, i) => (
        <section
          key={name}
          className="flex items-center gap-3 rounded-xl border p-3"
        >
          <VisorFace
            recipe={{ v: 1, style: "visors", look: "tile", seed: i, ...face }}
            state={state}
            size={44}
          />
          <div className="min-w-0">
            <h4 className="font-medium">{name}</h4>
            <p className="text-xs text-pretty text-muted-foreground">
              {status}
            </p>
          </div>
        </section>
      ))}
    </div>
  )
}
