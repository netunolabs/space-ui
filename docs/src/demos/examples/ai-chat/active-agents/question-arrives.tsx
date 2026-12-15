import { useState } from "react"

import {
  type ActiveAgent,
  ActiveAgents,
  type AgentQuestion,
} from "@/components/ui/ai-chat/active-agents"
import { Button } from "@/components/ui/button"

const team: ActiveAgent[] = [
  {
    id: "criativos",
    name: "Estúdio de criativos",
    hue: "marte",
    activity: "gerando 6 variações do banner de Ano-Novo",
  },
  {
    id: "relatorio",
    name: "Relatórios",
    hue: "mare",
    activity: "juntando os números de dezembro",
  },
  {
    id: "concorrencia",
    name: "Radar de concorrência",
    hue: "saturno",
    activity: "lendo os anúncios novos de 4 marcas",
  },
]

const formatQuestion: AgentQuestion = {
  id: "formato",
  agentId: "criativos",
  text: "Faço as variações em 4:5 ou em 9:16?",
}

export default function ActiveAgentsQuestionArrives() {
  const [questions, setQuestions] = useState<AgentQuestion[]>([])

  return (
    <div className="grid w-full max-w-xl justify-items-start gap-3">
      <ActiveAgents
        agents={team}
        questions={questions}
        className="w-full"
        renderQuestion={() => (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {["4:5, para o feed", "9:16, para os Stories"].map((choice) => (
              <Button
                key={choice}
                size="compact"
                variant="raised"
                onClick={() => setQuestions([])}
              >
                {choice}
              </Button>
            ))}
          </div>
        )}
      />
      <Button
        size="compact"
        variant="outline"
        disabled={questions.length > 0}
        focusableWhenDisabled
        onClick={() => setQuestions([formatQuestion])}
      >
        Receber a pergunta do Estúdio de criativos
      </Button>
    </div>
  )
}
