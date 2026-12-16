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
      <AgentMessage agentName="Paid media">
        <p>I started building the 3 Holiday Kit ad sets in Meta Ads.</p>
      </AgentMessage>
      {turn === "done" && (
        <AgentMessage agentName="Paid media">
          <p>
            Done: the 3 ad sets are created and paused, waiting for your
            approval.
          </p>
        </AgentMessage>
      )}
      <WorkingIndicator visible={turn === "working"} />
      <div className="grid gap-2">
        {turn === "stopped" && (
          <TurnStoppedCard
            reason="Meta Ads didn't respond after 5 attempts. The 2 ad sets already created are paused."
            onContinue={resume}
          />
        )}
        <Composer
          apiRef={composer}
          label="Message to Paid media"
          placeholder="Ask Paid media for something…"
        />
      </div>
    </div>
  )
}
