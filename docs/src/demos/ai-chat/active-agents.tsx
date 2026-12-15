import { useState } from "react"

import {
  type ActiveAgent,
  ActiveAgents,
  type AgentQuestion,
} from "@/components/ui/ai-chat/active-agents"
import { ChoiceQuestion } from "@/components/ui/ai-chat/choice-question"

const agents: ActiveAgent[] = [
  {
    id: "verba",
    name: "Controle de verba",
    hue: "nebulosa",
    activity: "conferindo a reserva de dezembro",
  },
  {
    id: "pauta",
    name: "Pesquisa de pauta",
    hue: "saturno",
    activity: "buscando tendências de presentes de beleza",
  },
]

const options: Record<string, string[]> = {
  reserva: [
    "Sim, pode usar",
    "Só metade (R$ 1.000)",
    "Não, mantenha a reserva",
  ],
  cpa: ["Pode pausar", "Só me avise", "Não pause"],
}

export default function ActiveAgentsDemo() {
  const [questions, setQuestions] = useState<AgentQuestion[]>([
    {
      id: "reserva",
      agentId: "verba",
      text: "Posso usar a reserva de R$ 2.000?",
    },
    {
      id: "cpa",
      agentId: "verba",
      text: "Pauso o Alcance amplo se o CPA passar de R$ 60?",
    },
  ])

  const answer = (id: string) =>
    setQuestions((list) => list.filter((item) => item.id !== id))

  return (
    <ActiveAgents
      agents={agents}
      questions={questions}
      className="w-full max-w-xl"
      renderQuestion={(question) => (
        <ChoiceQuestion
          key={question.id}
          density="compact"
          className="mt-1.5"
          questions={[
            {
              id: question.id,
              prompt: question.text,
              options: (options[question.id] ?? []).map((label) => ({
                value: label,
                label,
              })),
            },
          ]}
          onSubmit={() => answer(question.id)}
        />
      )}
    />
  )
}
