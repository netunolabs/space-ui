import { useEffect, useRef, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { NextStepSuggestions } from "@/components/ui/ai-chat/next-step-suggestions"
import { Button } from "@/components/ui/button"

const answer =
  "Yesterday's comments talk more about price than delivery. I set aside the 12 that ask for a discount and the 4 that complain about delivery time."

const nextSteps = [
  "Reply to the 4 about delivery time",
  "Create a 10% coupon",
  "See the comments by post",
  "Export the list",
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
        <AgentMessage agentName="Support" streaming={streaming}>
          <p>{streaming ? "Reading yesterday's comments…" : answer}</p>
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
        Analyze again
      </Button>
    </div>
  )
}
