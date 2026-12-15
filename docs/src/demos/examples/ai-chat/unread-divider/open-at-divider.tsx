import { Fragment, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { ConversationColumn } from "@/components/ui/ai-chat/conversation-column"
import {
  type CutoffItem,
  findNewMessagesCutoff,
  NewMessagesDivider,
} from "@/components/ui/ai-chat/new-messages-divider"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { Button } from "@/components/ui/button"

type Message = CutoffItem & { text: string }

const lastSeenAt = "2026-12-11T19:10:00-03:00"

const messages: Message[] = [
  {
    id: "pedido",
    own: true,
    createdAt: "2026-12-11T18:50:00-03:00",
    text: "Monta o calendário da semana do Natal?",
  },
  {
    id: "inicio",
    createdAt: "2026-12-11T18:52:00-03:00",
    text: "Monto sim. Começo pelos posts do Kit Natal e encaixo os Stories depois.",
  },
  {
    id: "segunda",
    createdAt: "2026-12-11T19:05:00-03:00",
    text: "Segunda vai um Reels de bastidores, e terça o carrossel de presentes.",
  },
  {
    id: "quarta",
    createdAt: "2026-12-11T19:06:00-03:00",
    text: "Quarta entra uma enquete nos Stories, e quinta o depoimento de uma cliente.",
  },
  {
    id: "pronto",
    createdAt: "2026-12-12T08:15:00-03:00",
    text: "Bom dia! Terminei o calendário: 7 posts e 12 Stories, todos em rascunho.",
  },
  {
    id: "aprovar",
    createdAt: "2026-12-12T08:17:00-03:00",
    text: "Ficou assim. Aprove os de segunda e terça primeiro, que saem antes:",
  },
]

const week = [
  "Segunda: Reels de bastidores",
  "Terça: carrossel de presentes",
  "Quarta: enquete nos Stories",
  "Quinta: depoimento de cliente",
  "Sexta: agradecimento de fim de ano",
]

const cutoff = findNewMessagesCutoff(messages, { lastSeenAt })

export default function UnreadDividerOpenAtDivider() {
  const [visit, setVisit] = useState(0)

  return (
    <div className="grid w-full max-w-xl justify-items-start gap-2">
      <Button
        size="compact"
        variant="outline"
        onClick={() => setVisit(visit + 1)}
      >
        Abrir a conversa de novo
      </Button>
      <div className="flex h-44 w-full flex-col overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
        <ConversationColumn
          key={visit}
          label="Conversa com Calendário editorial"
          initialScroll="anchor"
        >
          {messages.map((message) => (
            <Fragment key={message.id}>
              {message.id === cutoff && <NewMessagesDivider anchor />}
              {message.own ? (
                <UserMessage text={message.text} />
              ) : (
                <AgentMessage agentName="Calendário editorial">
                  <p>{message.text}</p>
                </AgentMessage>
              )}
            </Fragment>
          ))}
          <AgentMessage agentName="Calendário editorial">
            <ol>
              {week.map((day) => (
                <li key={day}>{day}</li>
              ))}
            </ol>
          </AgentMessage>
        </ConversationColumn>
      </div>
    </div>
  )
}
