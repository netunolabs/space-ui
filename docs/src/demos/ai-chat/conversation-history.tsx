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
    id: "legendas",
    title: "Legendas de Natal",
    updatedAt: "2026-12-10T14:32:00-03:00",
    lastReply:
      "Deixei 3 opções de legenda para o carrossel do Kit Natal, da mais curta para a mais longa.",
  },
  {
    id: "reclamacao",
    title: "Resposta à reclamação da entrega",
    updatedAt: "2026-12-09T18:40:00-03:00",
    attention: "Aguardando sua aprovação",
    lastReply:
      "Escrevi a resposta para a cliente que reclamou do atraso. Ela só sai depois que você aprovar.",
  },
  {
    id: "fotos",
    title: "Fotos do Kit Natal",
    updatedAt: "2026-12-08T11:20:00-03:00",
    lastReply: "Separei as 4 fotos com mais curtidas para o carrossel.",
  },
  {
    id: "calendario",
    title: "Calendário de dezembro",
    updatedAt: "2026-12-02T10:00:00-03:00",
    lastReply: "Montei o calendário com um post por dia até o Natal.",
  },
  {
    id: "black-friday",
    title: "Black Friday: respostas",
    updatedAt: "2026-11-27T16:00:00-03:00",
    lastReply: "Respondi as 32 perguntas sobre frete e cupom.",
  },
]

export default function ConversationHistoryDemo() {
  const [conversations, setConversations] = useState(history)
  const [currentId, setCurrentId] = useState("legendas")
  const created = useRef(0)
  const current = conversations.find(({ id }) => id === currentId)

  const startConversation = () => {
    created.current += 1
    const id = `nova-${created.current}`
    setConversations((list) => [
      { id, title: "Nova conversa", updatedAt: now },
      ...list,
    ])
    setCurrentId(id)
  }

  return (
    <div className="flex h-[440px] w-full max-w-xl flex-col overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
      <AgentHeader
        agent={{ name: "Community manager", hue: "netuno" }}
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
