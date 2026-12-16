import { useState } from "react"

import {
  AgentMessage,
  AgentMessageActions,
} from "@/components/ui/ai-chat/agent-message"
import { Button } from "@/components/ui/button"

const lines = [
  "I picked the 5 posts with the most saves in November.",
  "Before and after carousels top the list, with twice the account average.",
  "For December, I suggest repeating the format with the Holiday Kit.",
]

export default function AgentMessageStreaming() {
  const [streaming, setStreaming] = useState(true)
  const shown = streaming ? lines.slice(0, 2) : lines

  return (
    <div className="flex w-full max-w-xl flex-col items-start gap-3">
      <AgentMessage
        agentName="Community manager"
        streaming={streaming}
        className="w-full"
        actions={
          <AgentMessageActions
            reveal="always"
            text={lines.join("\n")}
            time="2026-12-10T09:15:00-03:00"
          />
        }
      >
        {shown.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </AgentMessage>
      <Button
        size="compact"
        variant="outline"
        onClick={() => setStreaming((current) => !current)}
      >
        {streaming ? "Finish the reply" : "Write again"}
      </Button>
    </div>
  )
}
