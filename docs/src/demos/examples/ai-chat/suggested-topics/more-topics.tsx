import {
  IconConfetti,
  IconMessageCircle,
  IconTrendingUp,
} from "@tabler/icons-react"
import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import {
  type ContentIdea,
  ContentIdeas,
} from "@/components/ui/ai-chat/content-ideas"
import { Button } from "@/components/ui/button"

const carnival: ContentIdea[] = [
  {
    id: "maquiagem-resistente",
    title: "Maquiagem que aguenta o bloco",
    reason:
      "Calor, suor e glitter: a pergunta mais comum no direct em fevereiro.",
    evidence: [{ icon: IconMessageCircle, label: "54 perguntas no direct" }],
    fit: "high",
  },
  {
    id: "tirar-glitter",
    title: "Como tirar o glitter sem irritar a pele",
    reason: "O demaquilante bifásico da Lumi resolve, e quase ninguém sabe.",
    fit: "high",
  },
]

const afterCarnival: ContentIdea[] = [
  {
    id: "quarta-feira",
    title: "Recuperação da pele na Quarta-feira de Cinzas",
    reason:
      "Depois de quatro dias de sol, a busca por máscara calmante dispara.",
    evidence: [{ icon: IconTrendingUp, label: "“pele pós-carnaval” +180%" }],
    fit: "medium",
  },
  {
    id: "fantasia",
    title: "Concurso de fantasia das seguidoras",
    reason: "Gera muito comentário, mas pouco ligado aos produtos.",
    evidence: [{ icon: IconConfetti, label: "12 marcas fizeram em 2026" }],
    fit: "low",
  },
]

export default function SuggestedTopicsMoreTopics() {
  const [askedForMore, setAskedForMore] = useState(false)

  return (
    <div className="flex w-full max-w-2xl flex-col items-start gap-4">
      <AgentMessage agentName="Planejamento" className="w-full">
        <p>Duas pautas para a semana do Carnaval:</p>
        <ContentIdeas ideas={carnival} />
      </AgentMessage>
      {askedForMore && (
        <AgentMessage agentName="Planejamento" className="w-full">
          <p>Mais duas, para depois da folia:</p>
          <ContentIdeas ideas={afterCarnival} start={carnival.length + 1} />
        </AgentMessage>
      )}
      <Button
        size="compact"
        variant="outline"
        disabled={askedForMore}
        focusableWhenDisabled
        onClick={() => setAskedForMore(true)}
      >
        Quero mais pautas
      </Button>
    </div>
  )
}
