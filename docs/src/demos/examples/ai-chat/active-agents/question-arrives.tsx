import { useState } from "react"

import {
  type ActiveAgent,
  ActiveAgents,
  type AgentQuestion,
} from "@/components/ui/ai-chat/active-agents"
import { Button } from "@/components/ui/button"

const team: ActiveAgent[] = [
  {
    id: "creatives",
    name: "Creative studio",
    hue: "mars",
    activity: "generating 6 variations of the New Year banner",
  },
  {
    id: "report",
    name: "Reports",
    hue: "tide",
    activity: "gathering the December numbers",
  },
  {
    id: "competitors",
    name: "Competitor radar",
    hue: "saturn",
    activity: "reading the new ads from 4 brands",
  },
]

const formatQuestion: AgentQuestion = {
  id: "format",
  agentId: "creatives",
  text: "Should I make the variations in 4:5 or 9:16?",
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
            {["4:5, for the feed", "9:16, for Stories"].map((choice) => (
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
        Get the question from Creative studio
      </Button>
    </div>
  )
}
