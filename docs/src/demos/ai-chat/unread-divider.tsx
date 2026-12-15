import { Fragment } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { formatPercent } from "@/components/ui/ai-chat/chat-format"
import { ChatTime } from "@/components/ui/ai-chat/chat-time"
import {
  type CutoffItem,
  NewMessagesDivider,
  useNewMessagesCutoff,
} from "@/components/ui/ai-chat/new-messages-divider"
import { UserMessage } from "@/components/ui/ai-chat/user-message"

type Message = CutoffItem & { text: string }

const lastSeenAt = "2026-12-09T18:45:00-03:00"
const now = "2026-12-10T08:30:00-03:00"

const messages: Message[] = [
  {
    id: "pedido",
    own: true,
    createdAt: "2026-12-09T18:39:00-03:00",
    text: "Me avisa quando aparecer pauta nova para a semana",
  },
  {
    id: "combinado",
    createdAt: "2026-12-09T18:40:00-03:00",
    text: "Combinado. Olho as buscas e os comentários todo dia às 8h e te trago o que aparecer.",
  },
  {
    id: "pautas",
    createdAt: "2026-12-10T08:02:00-03:00",
    text: `Encontrei 5 pautas para esta semana. A mais forte: presente de última hora, porque a busca por “presente de natal” subiu ${formatPercent(38)}.`,
  },
]

export default function UnreadDividerDemo() {
  const cutoff = useNewMessagesCutoff(messages, {
    lastSeenAt,
    conversationId: "pautas-da-semana",
  })

  return (
    <div className="flex w-full max-w-xl flex-col gap-2 rounded-xl bg-background p-4 text-sm ring-1 ring-border">
      {messages.map((message) => (
        <Fragment key={message.id}>
          {message.id === cutoff && <NewMessagesDivider />}
          {message.own ? (
            <UserMessage text={message.text} />
          ) : (
            <>
              <AgentMessage agentName="Pesquisa de pauta">
                <p>{message.text}</p>
              </AgentMessage>
              <ChatTime
                date={message.createdAt}
                format="relative"
                now={now}
                className="px-2"
              />
            </>
          )}
        </Fragment>
      ))}
    </div>
  )
}
