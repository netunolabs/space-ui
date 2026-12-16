import { useEffect, useRef, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { formatCount } from "@/components/ui/ai-chat/chat-format"
import { ConversationColumn } from "@/components/ui/ai-chat/conversation-column"

const PAGE_SIZE = 15
const TOTAL_DAYS = 45

const highlights = [
  "The most commented post was the serum Reel, with questions about the price.",
  "Two customers asked for a size exchange and were sent to support.",
  "The Holiday Kit carousel gathered compliments on the packaging.",
  "Many people asked if free shipping covers the Northeast.",
  "A negative comment about a delay got a reply in 10 minutes.",
]

const days = Array.from({ length: TOTAL_DAYS }, (_, index) => {
  const date = new Date(Date.UTC(2026, 9, 17 + index))
  const label = `${date.getUTCDate()}/${date.getUTCMonth() + 1}`
  const replies = formatCount(20 + ((index * 7) % 31), "reply", "replies")
  return {
    id: date.toISOString(),
    text: `${label}: ${replies} in the comments. ${highlights[index % highlights.length]}`,
  }
})

export default function ConversationColumnLoadOlder() {
  const [shown, setShown] = useState(PAGE_SIZE)
  const [loading, setLoading] = useState(false)
  const request = useRef(0)

  useEffect(() => () => window.clearTimeout(request.current), [])

  const loadOlder = () => {
    setLoading(true)
    request.current = window.setTimeout(() => {
      setShown((count) => Math.min(count + PAGE_SIZE, TOTAL_DAYS))
      setLoading(false)
    }, 1200)
  }

  return (
    <div className="flex h-48 w-full max-w-xl flex-col overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
      <ConversationColumn
        label="Conversation with Support"
        hasOlder={shown < TOTAL_DAYS}
        loadingOlder={loading}
        onLoadOlder={loadOlder}
        olderLabel="Loading earlier days"
      >
        {days.slice(TOTAL_DAYS - shown).map((entry) => (
          <AgentMessage key={entry.id} agentName="Support">
            <p>{entry.text}</p>
          </AgentMessage>
        ))}
      </ConversationColumn>
    </div>
  )
}
