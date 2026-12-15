import { Fragment, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { ConversationColumn } from "@/components/ui/ai-chat/conversation-column"
import {
  ConversationOutline,
  type OutlineItem,
} from "@/components/ui/ai-chat/conversation-outline"
import { UserMessage } from "@/components/ui/ai-chat/user-message"

const turns = [
  {
    id: "relatorio-alcance",
    request: "Compare o alcance de novembro com outubro",
    reply:
      "O alcance subiu 18%: 412 mil contas em novembro, contra 349 mil em outubro. Os Reels puxaram a alta, com 61% das contas alcançadas.",
  },
  {
    id: "relatorio-posts",
    request: "Quais posts foram melhor?",
    reply:
      "Os três primeiros foram Reels: o tutorial de hidratação, com 38 mil contas, o bastidor da fábrica, com 31 mil, e o unboxing do Kit Natal, com 27 mil.",
  },
  {
    id: "relatorio-stories",
    request: "E os stories?",
    reply:
      "As visualizações dos stories caíram 6%, mas as respostas dobraram depois que as caixinhas de pergunta voltaram às terças.",
  },
  {
    id: "relatorio-resumo",
    request: "Monte um resumo para a diretoria",
    reply:
      "Alcance 18% maior, puxado pelos Reels. Stories com menos visualizações e o dobro de respostas. Para dezembro, a sugestão é manter 3 Reels por semana.",
  },
  {
    id: "relatorio-pdf",
    request: "Exporte em PDF",
    reply:
      "Pronto: relatorio-novembro.pdf, com 4 páginas, está nos arquivos da conversa.",
  },
]

const items: OutlineItem[] = turns.map((turn) => ({
  id: turn.id,
  request: turn.request,
  replyId: `${turn.id}-resposta`,
  reply: turn.reply,
}))

export default function ConversationOutlineFollowCurrent() {
  const [current, setCurrent] = useState(turns[0].id)
  const request = turns.find((turn) => turn.id === current)?.request

  return (
    <div className="flex h-80 w-full flex-col overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
      <div className="flex h-11 shrink-0 items-center gap-2 border-b px-4">
        <span className="font-medium">Relatórios</span>
        <span className="truncate text-muted-foreground">{request}</span>
      </div>
      <div className="relative flex min-h-0 flex-1 flex-col">
        <ConversationColumn
          label="Conversa com Relatórios"
          initialScroll="top"
          listClassName="pr-10 pb-40"
        >
          {turns.map((turn) => (
            <Fragment key={turn.id}>
              <UserMessage id={turn.id} text={turn.request} />
              <AgentMessage id={`${turn.id}-resposta`} agentName="Relatórios">
                <p>{turn.reply}</p>
              </AgentMessage>
            </Fragment>
          ))}
        </ConversationColumn>
        <ConversationOutline
          items={items}
          currentId={current}
          onCurrentChange={setCurrent}
          minWidth={480}
        />
      </div>
    </div>
  )
}
