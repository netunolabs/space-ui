import {
  type FlowPhase,
  MultiAgentFlow,
  MultiAgentFlowCard,
} from "@/components/ui/ai-chat/multi-agent-flow"

const research = { name: "Pesquisa de público", hue: "saturno" } as const
const community = { name: "Community manager", hue: "netuno" } as const
const budget = { name: "Controle de verba", hue: "nebulosa" } as const

const partnerships: FlowPhase[] = [
  {
    id: "lista",
    title: "Lista",
    tasks: [
      {
        agent: research,
        text: "levantou 12 influenciadoras de skincare",
        status: "done",
        duration: 52,
      },
    ],
  },
  {
    id: "convites",
    title: "Convites",
    tasks: [
      {
        agent: community,
        text: "escreveu o convite",
        status: "done",
        duration: 31,
      },
      {
        agent: community,
        text: "mandar 12 mensagens: o Instagram limitou os envios",
        status: "failed",
        duration: 18,
      },
      { agent: community, text: "acompanhar as respostas", status: "paused" },
    ],
  },
  {
    id: "contratos",
    title: "Contratos",
    tasks: [
      {
        agent: budget,
        text: "reservar R$ 6.000,00 para as parcerias",
        status: "queued",
      },
    ],
  },
]

export default function AgentWorkflowWhenItFails() {
  return (
    <div className="grid w-full max-w-xl gap-4">
      <MultiAgentFlow
        name="Parcerias de dezembro"
        status="failed"
        phases={partnerships}
        duration={101}
      />
      <MultiAgentFlowCard
        name="Parcerias de dezembro"
        status="failed"
        phases={partnerships}
        duration={101}
      />
    </div>
  )
}
