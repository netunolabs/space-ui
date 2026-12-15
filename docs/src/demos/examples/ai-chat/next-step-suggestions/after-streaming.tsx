import { useEffect, useRef, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { NextStepSuggestions } from "@/components/ui/ai-chat/next-step-suggestions"
import { Button } from "@/components/ui/button"

const answer =
  "Os comentários de ontem falam mais de preço do que de entrega. Separei os 12 que pedem desconto e os 4 que reclamam do prazo."

const nextSteps = [
  "Responder os 4 sobre o prazo",
  "Criar um cupom de 10%",
  "Ver os comentários por post",
  "Exportar a lista",
]

export default function NextStepSuggestionsAfterStreaming() {
  const [streaming, setStreaming] = useState(false)
  const [turn, setTurn] = useState(1)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const askAgain = () => {
    setStreaming(true)
    setTurn((current) => current + 1)
    timer.current = window.setTimeout(() => setStreaming(false), 1800)
  }

  return (
    <div className="flex w-full max-w-xl flex-col items-start gap-4">
      <div className="w-full">
        <AgentMessage agentName="Atendimento" streaming={streaming}>
          <p>{streaming ? "Lendo os comentários de ontem…" : answer}</p>
        </AgentMessage>
        <NextStepSuggestions
          key={turn}
          suggestions={nextSteps}
          streaming={streaming}
        />
      </div>
      <Button
        size="compact"
        variant="outline"
        disabled={streaming}
        focusableWhenDisabled
        onClick={askAgain}
      >
        Analisar de novo
      </Button>
    </div>
  )
}
