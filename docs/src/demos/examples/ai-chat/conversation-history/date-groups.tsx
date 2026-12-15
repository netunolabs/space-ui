import { useState } from "react"

import {
  ConversationHistory,
  type ConversationSummary,
} from "@/components/ui/ai-chat/conversation-history"

const now = "2026-12-10T15:00:00-03:00"

const inbox: ConversationSummary[] = [
  {
    id: "troca",
    title: "Troca do hidratante",
    updatedAt: "2026-12-10T11:20:00-03:00",
  },
  {
    id: "elogio",
    title: "Elogio no post do sérum",
    updatedAt: "2026-12-10T09:05:00-03:00",
  },
  {
    id: "cupom",
    title: "Cupom que não funcionou",
    updatedAt: "2026-12-09T17:40:00-03:00",
    attention: "Aguardando sua resposta",
  },
  {
    id: "nordeste",
    title: "Prazo para o Nordeste",
    updatedAt: "2026-12-08T14:10:00-03:00",
  },
  {
    id: "vegano",
    title: "Dúvida sobre o kit vegano",
    updatedAt: "2026-12-06T10:00:00-03:00",
  },
  {
    id: "atraso",
    title: "Reclamação de atraso",
    updatedAt: "2026-12-03T16:30:00-03:00",
  },
  {
    id: "duplicado",
    title: "Pedido cobrado duas vezes",
    updatedAt: "2026-11-20T13:15:00-03:00",
  },
  {
    id: "inicio",
    title: "Primeiras respostas automáticas",
    updatedAt: "2025-10-14T09:00:00-03:00",
  },
]

export default function ConversationHistoryDateGroups() {
  const [currentId, setCurrentId] = useState<string | undefined>("troca")
  const current = inbox.find(({ id }) => id === currentId)

  return (
    <div className="flex w-full max-w-md items-center gap-2 rounded-xl bg-background px-3 py-2 text-sm ring-1 ring-border">
      <ConversationHistory
        conversations={inbox}
        currentId={currentId}
        agentName="SAC do Instagram"
        now={now}
        timeZone="America/Sao_Paulo"
        align="start"
        onSelect={setCurrentId}
        onNewConversation={() => setCurrentId(undefined)}
      />
      <span className="truncate">{current?.title ?? "Nova conversa"}</span>
    </div>
  )
}
