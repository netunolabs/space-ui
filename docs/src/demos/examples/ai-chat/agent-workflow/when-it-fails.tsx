import {
  type FlowPhase,
  MultiAgentFlow,
  MultiAgentFlowCard,
} from "@/components/ui/ai-chat/multi-agent-flow"

const research = { name: "Audience research", hue: "saturn" } as const
const community = { name: "Community manager", hue: "uranus" } as const
const budget = { name: "Budget control", hue: "nebula" } as const

const partnerships: FlowPhase[] = [
  {
    id: "list",
    title: "List",
    tasks: [
      {
        agent: research,
        text: "found 12 skincare influencers",
        status: "done",
        duration: 52,
      },
    ],
  },
  {
    id: "invitations",
    title: "Invitations",
    tasks: [
      {
        agent: community,
        text: "wrote the invitation",
        status: "done",
        duration: 31,
      },
      {
        agent: community,
        text: "send 12 messages: Instagram limited the sends",
        status: "failed",
        duration: 18,
      },
      { agent: community, text: "follow up on the replies", status: "paused" },
    ],
  },
  {
    id: "contracts",
    title: "Contracts",
    tasks: [
      {
        agent: budget,
        text: "set aside $6,000.00 for the partnerships",
        status: "queued",
      },
    ],
  },
]

export default function AgentWorkflowWhenItFails() {
  return (
    <div className="grid w-full max-w-xl gap-4">
      <MultiAgentFlow
        name="December partnerships"
        status="failed"
        phases={partnerships}
        duration={101}
      />
      <MultiAgentFlowCard
        name="December partnerships"
        status="failed"
        phases={partnerships}
        duration={101}
      />
    </div>
  )
}
