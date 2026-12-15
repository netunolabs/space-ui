import { Fragment } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { formatDayTime } from "@/components/ui/ai-chat/chat-format"
import { ConversationColumn } from "@/components/ui/ai-chat/conversation-column"
import { ConversationOutline } from "@/components/ui/ai-chat/conversation-outline"
import { UserMessage } from "@/components/ui/ai-chat/user-message"

const turns = [
  {
    id: "legendas",
    request: "Crie 3 legendas para o post do Kit Natal",
    reply:
      "Aqui estão as 3 opções, da mais curta para a mais longa: “Presente pronto, sem correria.”, “O Kit Natal Lumi chega em até 3 dias úteis e já vai embalado.” e “Presente pronto e sem correria: o Kit Natal Lumi chega em até 3 dias úteis, embalado para presente. Garanta o seu pelo link da bio.”",
  },
  {
    id: "curta",
    request: "Agora uma versão mais curta",
    reply: "“Presente pronto, sem correria. Link na bio.”",
  },
  {
    id: "agendar",
    request: "Agende para sexta às 18h",
    reply: `Agendado para ${formatDayTime("2026-12-11T18:00:00-03:00")}, no Instagram da Lumi Cosméticos. Te aviso quando sair.`,
  },
  {
    id: "prazo",
    request: "Responde quem perguntou do prazo de entrega",
    reply: "Deixei 7 respostas prontas para você aprovar.",
  },
]

const outline = turns.map((turn) => ({
  id: `pedido-${turn.id}`,
  request: turn.request,
  replyId: `resposta-${turn.id}`,
  reply: turn.reply,
}))

export default function ConversationOutlineDemo() {
  return (
    <div className="relative flex h-[360px] w-full max-w-xl flex-col overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
      <ConversationColumn
        label="Conversa com Community manager"
        listClassName="pr-10"
      >
        {turns.map((turn) => (
          <Fragment key={turn.id}>
            <UserMessage id={`pedido-${turn.id}`} text={turn.request} />
            <AgentMessage
              id={`resposta-${turn.id}`}
              agentName="Community manager"
            >
              <p>{turn.reply}</p>
            </AgentMessage>
          </Fragment>
        ))}
      </ConversationColumn>
      <ConversationOutline items={outline} minWidth={360} defaultOpen />
    </div>
  )
}
