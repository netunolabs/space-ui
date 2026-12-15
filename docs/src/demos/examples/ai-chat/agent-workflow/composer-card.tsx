import { useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import {
  type FlowPhase,
  MultiAgentFlowCard,
} from "@/components/ui/ai-chat/multi-agent-flow"

const creative = { name: "Criativos", hue: "aurora" } as const
const community = { name: "Community manager", hue: "netuno" } as const
const media = { name: "Mídia paga", hue: "mare" } as const

function christmasCampaign(bannerStartedAt: number): FlowPhase[] {
  return [
    {
      id: "briefing",
      title: "Briefing",
      tasks: [
        {
          agent: community,
          text: "resumiu o que vendeu em 2025",
          status: "done",
          duration: 46,
        },
      ],
    },
    {
      id: "criativos",
      title: "Criativos",
      tasks: [
        {
          agent: creative,
          text: "desenhou o carrossel do Kit Natal",
          status: "done",
          duration: 128,
        },
        {
          agent: creative,
          text: "gerando 3 banners para os Stories",
          status: "running",
          startedAt: bannerStartedAt,
        },
      ],
    },
    {
      id: "publicacao",
      title: "Publicação",
      tasks: [
        {
          agent: media,
          text: "montar a campanha no Meta Ads",
          status: "queued",
        },
        { agent: community, text: "agendar os posts", status: "queued" },
      ],
    },
  ]
}

export default function AgentWorkflowComposerCard() {
  const [startedAt] = useState(() => Date.now() - 251_000)
  const [phases] = useState(() => christmasCampaign(Date.now() - 64_000))

  return (
    <div className="grid w-full max-w-xl gap-2">
      <MultiAgentFlowCard
        name="Campanha de Natal"
        phases={phases}
        startedAt={startedAt}
      />
      <Composer
        label="Mensagem para Mídia paga"
        placeholder="Peça algo enquanto o fluxo roda"
      />
    </div>
  )
}
