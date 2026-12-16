import { useEffect, useRef, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { ConversationSkeleton } from "@/components/ui/ai-chat/conversation-skeleton"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { Button } from "@/components/ui/button"

const conversations = [
  {
    id: "reels",
    title: "Reels ideas",
    network: "fast network, 150 ms",
    responseMs: 150,
    ask: "Give me 3 Reels ideas with the new serum",
    reply:
      "A 7-day before and after, a night routine in 30 seconds and a behind-the-scenes look at bottling in the factory.",
  },
  {
    id: "stories",
    title: "Stories poll",
    network: "slow network, 2.5 s",
    responseMs: 2500,
    ask: "Put together a poll for Friday's stories",
    reply:
      "How about “Which kit would you give as a gift?”, with the Holiday Kit and the Summer Kit as options.",
  },
]

export default function ConversationLoadingFastNetwork() {
  const [open, setOpen] = useState(conversations[0])
  const [loading, setLoading] = useState(false)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const openConversation = (next: (typeof conversations)[number]) => {
    setOpen(next)
    setLoading(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setLoading(false), next.responseMs)
  }

  return (
    <div className="grid w-full max-w-xl gap-3">
      <div className="flex flex-wrap gap-2">
        {conversations.map((conversation) => (
          <Button
            key={conversation.id}
            size="compact"
            variant="outline"
            disabled={loading}
            focusableWhenDisabled
            onClick={() => openConversation(conversation)}
          >
            {conversation.title} ({conversation.network})
          </Button>
        ))}
      </div>
      <div className="min-h-72 rounded-xl bg-background p-4 ring-1 ring-border">
        {loading ? (
          <ConversationSkeleton label={`Loading ${open.title}`} />
        ) : (
          <div className="grid gap-4">
            <UserMessage text={open.ask} />
            <AgentMessage agentName="Community manager">
              <p>{open.reply}</p>
            </AgentMessage>
          </div>
        )}
      </div>
    </div>
  )
}
