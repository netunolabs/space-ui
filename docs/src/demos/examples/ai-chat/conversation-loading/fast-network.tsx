import { useEffect, useRef, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { ConversationSkeleton } from "@/components/ui/ai-chat/conversation-skeleton"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { Button } from "@/components/ui/button"

const conversations = [
  {
    id: "reels",
    title: "Ideias de Reels",
    network: "rede rápida, 150 ms",
    responseMs: 150,
    ask: "Me dá 3 ideias de Reels com o sérum novo",
    reply:
      "Um antes e depois de 7 dias, uma rotina da noite em 30 segundos e os bastidores do envase na fábrica.",
  },
  {
    id: "stories",
    title: "Enquete nos stories",
    network: "rede lenta, 2,5 s",
    responseMs: 2500,
    ask: "Monta uma enquete para os stories de sexta",
    reply:
      "Que tal “Qual kit você daria de presente?”, com o Kit Natal e o Kit Verão como opções.",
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
          <ConversationSkeleton label={`Carregando ${open.title}`} />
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
