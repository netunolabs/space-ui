import { useState } from "react"

import {
  ConversationHistory,
  type ConversationSummary,
} from "@/components/ui/ai-chat/conversation-history"

const now = "2026-12-10T15:00:00-03:00"

const inbox: ConversationSummary[] = [
  {
    id: "exchange",
    title: "Moisturizer exchange",
    updatedAt: "2026-12-10T11:20:00-03:00",
  },
  {
    id: "compliment",
    title: "Compliment on the serum post",
    updatedAt: "2026-12-10T09:05:00-03:00",
  },
  {
    id: "coupon",
    title: "Coupon that didn't work",
    updatedAt: "2026-12-09T17:40:00-03:00",
    attention: "Waiting for your reply",
  },
  {
    id: "northeast",
    title: "Delivery time to the Northeast",
    updatedAt: "2026-12-08T14:10:00-03:00",
  },
  {
    id: "vegan",
    title: "Question about the vegan kit",
    updatedAt: "2026-12-06T10:00:00-03:00",
  },
  {
    id: "delay",
    title: "Complaint about a delay",
    updatedAt: "2026-12-03T16:30:00-03:00",
  },
  {
    id: "double-charge",
    title: "Order charged twice",
    updatedAt: "2026-11-20T13:15:00-03:00",
  },
  {
    id: "start",
    title: "First automatic replies",
    updatedAt: "2025-10-14T09:00:00-03:00",
  },
]

export default function ConversationHistoryDateGroups() {
  const [currentId, setCurrentId] = useState<string | undefined>("exchange")
  const current = inbox.find(({ id }) => id === currentId)

  return (
    <div className="flex w-full max-w-md items-center gap-2 rounded-xl bg-background px-3 py-2 text-sm ring-1 ring-border">
      <ConversationHistory
        conversations={inbox}
        currentId={currentId}
        agentName="Instagram support"
        now={now}
        timeZone="America/Sao_Paulo"
        align="start"
        onSelect={setCurrentId}
        onNewConversation={() => setCurrentId(undefined)}
      />
      <span className="truncate">{current?.title ?? "New conversation"}</span>
    </div>
  )
}
