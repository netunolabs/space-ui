import { useState } from "react"

import {
  AgentMessage,
  AgentMessageActions,
} from "@/components/ui/ai-chat/agent-message"
import { Button } from "@/components/ui/button"

const lines = [
  "Separei os 5 posts com mais salvamentos em novembro.",
  "Os carrosséis de antes e depois puxam a lista, com o dobro da média da conta.",
  "Para dezembro, sugiro repetir o formato com o Kit Natal.",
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
        {streaming ? "Terminar a resposta" : "Escrever de novo"}
      </Button>
    </div>
  )
}
