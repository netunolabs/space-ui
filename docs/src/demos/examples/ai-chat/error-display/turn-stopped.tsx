import { useEffect, useRef, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { Composer, type ComposerApi } from "@/components/ui/ai-chat/composer"
import { TurnStoppedCard } from "@/components/ui/ai-chat/conversation-error.turn-stopped"
import { WorkingIndicator } from "@/components/ui/ai-chat/working-indicator"

type Turn = "stopped" | "working" | "done"

export default function ErrorDisplayTurnStopped() {
  const [turn, setTurn] = useState<Turn>("stopped")
  const composer = useRef<ComposerApi>(null)

  useEffect(() => {
    if (turn !== "working") return
    const timer = window.setTimeout(() => setTurn("done"), 2500)
    return () => window.clearTimeout(timer)
  }, [turn])

  const resume = () => {
    setTurn("working")
    composer.current?.focus()
  }

  return (
    <div className="grid w-full max-w-xl gap-3">
      <AgentMessage agentName="Mídia paga">
        <p>
          Comecei a montar os 3 conjuntos de anúncios do Kit Natal no Meta Ads.
        </p>
      </AgentMessage>
      {turn === "done" && (
        <AgentMessage agentName="Mídia paga">
          <p>
            Pronto: os 3 conjuntos estão criados e pausados, esperando a sua
            aprovação.
          </p>
        </AgentMessage>
      )}
      <WorkingIndicator visible={turn === "working"} />
      <div className="grid gap-2">
        {turn === "stopped" && (
          <TurnStoppedCard
            reason="O Meta Ads não respondeu depois de 5 tentativas. Os 2 conjuntos já criados estão pausados."
            onContinue={resume}
          />
        )}
        <Composer
          apiRef={composer}
          label="Mensagem para Mídia paga"
          placeholder="Peça algo à Mídia paga…"
        />
      </div>
    </div>
  )
}
