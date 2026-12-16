import { useRef, useState } from "react"

import { AgentHeader } from "@/components/ui/ai-chat/agent-header"
import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import {
  ConversationHistory,
  type ConversationSummary,
} from "@/components/ui/ai-chat/conversation-history"

type Conversation = ConversationSummary & { lastReply?: string }

const now = "2026-12-10T15:00:00-03:00"

const history: Conversation[] = [
  {
    id: "captions",
    title: "Holiday captions",
    updatedAt: "2026-12-10T14:32:00-03:00",
    lastReply:
      "I left 3 caption options for the Holiday Kit carousel, from shortest to longest.",
  },
  {
    id: "complaint",
    title: "Reply to the delivery complaint",
    updatedAt: "2026-12-09T18:40:00-03:00",
    attention: "Waiting for your approval",
    lastReply:
      "I wrote the reply to the customer who complained about the delay. It only goes out after you approve it.",
  },
  {
    id: "photos",
    title: "Holiday Kit photos",
    updatedAt: "2026-12-08T11:20:00-03:00",
    lastReply: "I picked the 4 photos with the most likes for the carousel.",
  },
  {
    id: "calendar",
    title: "December calendar",
    updatedAt: "2026-12-02T10:00:00-03:00",
    lastReply: "I built the calendar with one post a day until the holidays.",
  },
  {
    id: "black-friday",
    title: "Black Friday: replies",
    updatedAt: "2026-11-27T16:00:00-03:00",
    lastReply: "I answered the 32 questions about shipping and coupons.",
  },
]

export default function ConversationHistoryDemo() {
  const [conversations, setConversations] = useState(history)
  const [currentId, setCurrentId] = useState("captions")
  const created = useRef(0)
  const current = conversations.find(({ id }) => id === currentId)

  const startConversation = () => {
    created.current += 1
    const id = `new-${created.current}`
    setConversations((list) => [
      { id, title: "New conversation", updatedAt: now },
      ...list,
    ])
    setCurrentId(id)
  }

  return (
    <div className="flex h-[440px] w-full max-w-xl flex-col overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
      <AgentHeader
        agent={{ name: "Community manager", hue: "uranus" }}
        title={current?.title}
        onNewConversation={startConversation}
        history={
          <ConversationHistory
            conversations={conversations}
            currentId={currentId}
            agentName="Community manager"
            now={now}
            defaultOpen
            onSelect={setCurrentId}
            onNewConversation={startConversation}
          />
        }
      />
      {current?.lastReply && (
        <AgentMessage agentName="Community manager" className="p-4">
          <p>{current.lastReply}</p>
        </AgentMessage>
      )}
    </div>
  )
}
