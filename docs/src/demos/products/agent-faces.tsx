import { cn } from "cn"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Face,
  type FaceRecipe,
  type FaceState,
  faceText,
  rollFaceRecipe,
} from "@/components/ui/faces/face"
import { FaceCreator } from "@/components/ui/faces/face-creator"
import { toast } from "@/components/ui/toast"

type Agent = { name: string; state: FaceState; face: FaceRecipe }

const team: Agent[] = [
  {
    name: "Paid media",
    state: "work",
    face: rollFaceRecipe("masks", "Content"),
  },
  {
    name: "Comments",
    state: "wait",
    face: rollFaceRecipe("people", "Comments"),
  },
  {
    name: "Reports",
    state: "think",
    face: rollFaceRecipe("worlds", "Reports"),
  },
  { name: "Calendar", state: "done", face: rollFaceRecipe("visors", "Agenda") },
  {
    name: "Research",
    state: "speak",
    face: rollFaceRecipe("orbs", "Research"),
  },
  {
    name: "Support",
    state: "idle",
    face: rollFaceRecipe("natives", "Support"),
  },
  {
    name: "Billing",
    state: "error",
    face: rollFaceRecipe("phases", "Billing"),
  },
  { name: "Launch", state: "pause", face: rollFaceRecipe("runes", "Launch") },
]

type AgentRowProps = { agent: Agent; current: boolean; onPick: () => void }

function AgentRow({ agent, current, onPick }: AgentRowProps) {
  return (
    <button
      type="button"
      aria-pressed={current}
      onClick={onPick}
      className={cn(
        "flex w-full cursor-pointer items-center gap-3 rounded-xl p-2 text-left transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-inset",
        current ? "bg-accent text-accent-foreground" : "hover:bg-accent/50",
      )}
    >
      <Face recipe={agent.face} state={agent.state} size={40} />
      <span className="min-w-0 @max-2xl:pr-2">
        <span className="block truncate text-sm font-medium">{agent.name}</span>
        <span className="block truncate text-xs text-muted-foreground">
          {faceText("state", agent.state)}
        </span>
      </span>
    </button>
  )
}

export default function AgentFacesProduct() {
  const [agents, setAgents] = useState(team)
  const [name, setName] = useState(team[0].name)
  const current = agents.find((agent) => agent.name === name) ?? agents[0]

  const setFace = (face: FaceRecipe) =>
    setAgents((all) =>
      all.map((agent) => (agent.name === name ? { ...agent, face } : agent)),
    )

  return (
    <div className="@container size-full bg-background text-foreground">
      <div className="flex size-full @max-2xl:flex-col">
        <section
          aria-label="Agents"
          className="shrink-0 border-border @max-2xl:border-b @2xl:w-60 @2xl:overflow-y-auto @2xl:border-r"
        >
          <h2 className="flex h-14 items-center px-5 font-medium @max-2xl:sr-only">
            Your agents
          </h2>
          <ul className="flex gap-1 p-3 @max-2xl:overflow-x-auto @2xl:flex-col @2xl:pt-0">
            {agents.map((agent) => (
              <li key={agent.name} className="shrink-0">
                <AgentRow
                  agent={agent}
                  current={agent === current}
                  onPick={() => setName(agent.name)}
                />
              </li>
            ))}
          </ul>
        </section>
        <section
          aria-label={`The face of ${current.name}`}
          className="flex min-h-0 min-w-0 flex-1 flex-col"
        >
          <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b px-5">
            <h2 className="truncate font-medium">{current.name}</h2>
            <Button
              size="sm"
              onClick={() => toast.success(`${current.name} has a new face`)}
            >
              Save face
            </Button>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto p-5 @4xl:p-8">
            <FaceCreator
              className="mx-auto max-w-5xl"
              value={current.face}
              onValueChange={setFace}
              seed={current.name}
            />
          </div>
        </section>
      </div>
    </div>
  )
}
