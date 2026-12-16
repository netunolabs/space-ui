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
            verb={{
              running: "Sending the pause for",
              done: "Sent the pause for",
            }}
            object="the Skincare interest ad set"
            status={phase === "sending" ? "running" : "done"}
            duration={3}
          />
        )}
        {phase === "answered" && (
          <AgentMessage agentName="Paid media">
            <p>
              Meta Ads confirmed the pause. The ad set's budget goes to December
              remarketing starting tomorrow.
            </p>
          </AgentMessage>
        )}
        <WorkingIndicator
          visible={phase === "starting" || phase === "confirming"}
          label={
            phase === "confirming"
              ? "Waiting for Meta Ads to confirm…"
              : undefined
          }
          announcement="Paid media is working"
          turnId={turn}
        />
      </div>
      <Button size="xs" variant="outline" onClick={advance}>
        {phase === "answered" ? "Start another turn" : "Next step"}
      </Button>
    </div>
  )
}
