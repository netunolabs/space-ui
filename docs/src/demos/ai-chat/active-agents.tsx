import { useState } from "react"

import {
  type ActiveAgent,
  ActiveAgents,
  type AgentQuestion,
} from "@/components/ui/ai-chat/active-agents"
import { ChoiceQuestion } from "@/components/ui/ai-chat/choice-question"

const agents: ActiveAgent[] = [
  {
    id: "budget",
    name: "Budget control",
    hue: "nebula",
    activity: "checking the December reserve",
  },
  {
    id: "idea",
    name: "Topic research",
    hue: "saturn",
    activity: "looking for beauty gift trends",
  },
]

const options: Record<string, string[]> = {
  reserve: ["Yes, go ahead", "Only half ($1,000)", "No, keep the reserve"],
  cpa: ["You can pause it", "Just let me know", "Don't pause it"],
}

export default function ActiveAgentsDemo() {
  const [questions, setQuestions] = useState<AgentQuestion[]>([
    {
      id: "reserve",
      agentId: "budget",
      text: "Can I use the $2,000 reserve?",
    },
    {
      id: "cpa",
      agentId: "budget",
      text: "Should I pause Broad reach if the CPA goes over $60?",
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
