import { useState } from "react"

import {
  MultiAgentFlowCard,
  type MultiAgentFlowCardProps,
  MultiAgentFlowStack,
} from "@/components/ui/ai-chat/multi-agent-flow"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

const reports = { name: "Relatórios", hue: "saturno" } as const
const creative = { name: "Criativos", hue: "aurora" } as const
const media = { name: "Mídia paga", hue: "mare" } as const

function runningFlows(now: number): MultiAgentFlowCardProps[] {
  return [
    {
      name: "Relatório de novembro",
      startedAt: now - 186_000,
      phases: [
        {
          id: "coleta",
          title: "Coleta",
          tasks: [
            {
              agent: reports,
              text: "leu as métricas do Instagram",
              status: "done",
              duration: 34,
            },
            {
              agent: reports,
              text: "lendo as métricas do Meta Ads",
              status: "running",
              startedAt: now - 21_000,
            },
          ],
        },
        {
          id: "texto",
          title: "Texto",
          tasks: [
            { agent: reports, text: "escrever o resumo", status: "queued" },
          ],
        },
      ],
    },
    {
      name: "Vitrine de Ano-Novo",
      startedAt: now - 75_000,
      phases: [
        {
          id: "fotos",
          title: "Fotos",
          tasks: [
            {
              agent: creative,
              text: "tratando 8 fotos da vitrine",
              status: "running",
              startedAt: now - 75_000,
            },
          ],
        },
        {
          id: "anuncio",
          title: "Anúncio",
          tasks: [
            {
              agent: media,
              text: "montar o anúncio de catálogo",
              status: "queued",
            },
          ],
        },
      ],
    },
  ]
}

export default function AgentWorkflowStackedFlows() {
  const [flows] = useState(() => runningFlows(Date.now()))
  const [open, setOpen] = useState(false)

  return (
    <div className="w-full max-w-xl">
      <MultiAgentFlowStack flows={flows} onShowAll={() => setOpen(true)} />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Fluxos em andamento</DialogTitle>
          </DialogHeader>
          <div className="grid gap-2">
            {flows.map((flow) => (
              <MultiAgentFlowCard key={flow.name} {...flow} />
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
