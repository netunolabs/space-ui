import { useState } from "react"

import {
  type FlowPhase,
  MultiAgentFlow,
} from "@/components/ui/ai-chat/multi-agent-flow"

const research = { name: "Pesquisa de pauta", hue: "saturno" } as const
const writer = { name: "Community manager", hue: "netuno" } as const
const reviewer = { name: "Revisor de textos", hue: "aurora" } as const
const paidMedia = { name: "Mídia paga", hue: "mare" } as const

function launchPhases(captionsStartedAt: number): FlowPhase[] {
  return [
    {
      id: "pesquisa",
      title: "Pesquisa",
      tasks: [
        {
          agent: research,
          text: "levantou o público do Sérum C",
          status: "done",
          duration: 38,
        },
        {
          agent: research,
          text: "comparou 3 lançamentos de concorrentes",
          status: "done",
          duration: 41,
        },
      ],
    },
    {
      id: "textos",
      title: "Textos",
      tasks: [
        {
          agent: writer,
          text: "escreveu o roteiro do Reels",
          status: "done",
          duration: 54,
        },
        {
          agent: reviewer,
          text: "escrevendo 4 legendas",
          status: "running",
          startedAt: captionsStartedAt,
        },
        { agent: reviewer, text: "revisar os anúncios", status: "queued" },
      ],
    },
    {
      id: "midia",
      title: "Mídia",
      tasks: [
        { agent: paidMedia, text: "montar 3 conjuntos", status: "queued" },
        {
          agent: paidMedia,
          text: "dividir R$ 9.000,00 entre os conjuntos",
          status: "queued",
        },
      ],
    },
  ]
}

export default function MultiAgentFlowDemo() {
  const [startedAt] = useState(() => Date.now() - 233_000)
  const [phases] = useState(() => launchPhases(Date.now() - 47_000))

  return (
    <MultiAgentFlow
      className="w-full max-w-xl"
      name="Lançamento Sérum C"
      status="running"
      startedAt={startedAt}
      phases={phases}
    />
  )
}
