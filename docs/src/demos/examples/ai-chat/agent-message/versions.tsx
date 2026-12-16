import { useState } from "react"

import {
  AgentMessage,
  AgentMessageActions,
} from "@/components/ui/ai-chat/agent-message"

const replies = [
  "Good morning! The Holiday Kit arrives in up to 2 business days and comes gift-wrapped.",
  "Hi, Marina! It will: up to 2 business days, and the kit already comes in a gift box.",
  "Don't worry: the Holiday Kit arrives in up to 2 business days, ready to gift.",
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
      <p>Suggested reply to the comment from @marinasilva:</p>
      <blockquote>{reply}</blockquote>
    </AgentMessage>
  )
}
