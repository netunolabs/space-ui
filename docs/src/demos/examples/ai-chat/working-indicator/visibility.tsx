import { IconBrandMeta } from "@tabler/icons-react"
import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { WorkRow } from "@/components/ui/ai-chat/work-row"
import { WorkingIndicator } from "@/components/ui/ai-chat/working-indicator"
import { Button } from "@/components/ui/button"

type Phase = "starting" | "sending" | "confirming" | "answered"

const order: Phase[] = ["starting", "sending", "confirming", "answered"]

export default function WorkingIndicatorVisibility() {
  const [phase, setPhase] = useState<Phase>("starting")
  const [turn, setTurn] = useState(1)

  const advance = () => {
    if (phase === "answered") {
      setTurn(turn + 1)
      setPhase("starting")
      return
    }
    setPhase(order[order.indexOf(phase) + 1])
  }

  return (
    <div className="grid w-full max-w-xl justify-items-start gap-3">
      <div className="w-full">
        {phase !== "starting" && (
          <WorkRow
            icon={IconBrandMeta}
            verb={{ running: "Enviando a pausa do", done: "Enviou a pausa do" }}
            object="conjunto Interesse em skincare"
            status={phase === "sending" ? "running" : "done"}
            duration={3}
          />
        )}
        {phase === "answered" && (
          <AgentMessage agentName="Mídia paga">
            <p>
              O Meta Ads confirmou a pausa. A verba do conjunto vai para o
              Remarketing dezembro a partir de amanhã.
            </p>
          </AgentMessage>
        )}
        <WorkingIndicator
          visible={phase === "starting" || phase === "confirming"}
          label={
            phase === "confirming"
              ? "Esperando o Meta Ads confirmar…"
              : undefined
          }
          announcement="Mídia paga está trabalhando"
          turnId={turn}
        />
      </div>
      <Button size="xs" variant="outline" onClick={advance}>
        {phase === "answered" ? "Começar outro turno" : "Próxima etapa"}
      </Button>
    </div>
  )
}
