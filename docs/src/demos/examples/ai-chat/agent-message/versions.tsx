import { useState } from "react"

import {
  AgentMessage,
  AgentMessageActions,
} from "@/components/ui/ai-chat/agent-message"

const replies = [
  "Bom dia! O Kit Natal chega em até 2 dias úteis e já vai embalado para presente.",
  "Oi, Marina! Chega sim: até 2 dias úteis, e o kit já vai na caixa de presente.",
  "Pode ficar tranquila: o Kit Natal chega em até 2 dias úteis, pronto para presentear.",
]

export default function AgentMessageVersions() {
  const [count, setCount] = useState(2)
  const [value, setValue] = useState(1)
  const reply = replies[value]

  const writeAnother = () => {
    const next = Math.min(count + 1, replies.length)
    setCount(next)
    setValue(next - 1)
  }

  return (
    <AgentMessage
      agentName="Community manager"
      className="w-full max-w-xl"
      actions={
        <AgentMessageActions
          reveal="always"
          text={reply}
          time="2026-12-10T11:20:00-03:00"
          versions={{ value, count, onValueChange: setValue }}
          onRetry={writeAnother}
          onRetryWith={writeAnother}
        />
      }
    >
      <p>Sugestão de resposta para o comentário da @marinasilva:</p>
      <blockquote>{reply}</blockquote>
    </AgentMessage>
  )
}
