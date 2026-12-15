import { Fragment, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import {
  ConversationColumn,
  type ScrollPosition,
} from "@/components/ui/ai-chat/conversation-column"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

type Thread = {
  id: string
  title: string
  turns: { ask: string; answer: string }[]
}

const threads: Thread[] = [
  {
    id: "vitrine",
    title: "Vitrine de Natal",
    turns: [
      {
        ask: "Quais produtos entram na vitrine de Natal?",
        answer:
          "O Kit Natal abre a vitrine, porque é o mais buscado da loja desde novembro. Depois vêm o sérum de vitamina C e o hidratante de 50 ml.",
      },
      {
        ask: "Por que o sérum e não o protetor?",
        answer:
          "O sérum sai junto com o kit em 1 de cada 3 pedidos. O protetor vende mais em janeiro, então guardei para a vitrine de verão.",
      },
      {
        ask: "Tem estoque para tudo isso?",
        answer:
          "O kit tem 420 unidades e o sérum 180. No ritmo de dezembro, o sérum acaba antes do dia 20: vale pedir mais.",
      },
    ],
  },
  {
    id: "trocas",
    title: "Política de trocas",
    turns: [
      {
        ask: "Resume a política de trocas para os Stories",
        answer:
          "Troca em até 30 dias depois da entrega, com a nota fiscal. Produto aberto só troca com defeito de fabricação.",
      },
      {
        ask: "E os presentes de Natal?",
        answer:
          "Presentes comprados em dezembro podem ser trocados até 31 de janeiro, mesmo depois dos 30 dias.",
      },
      {
        ask: "Quem paga o frete da troca?",
        answer:
          "A loja paga o frete da primeira troca. Cabe tudo em três Stories: prazo, presentes e frete.",
      },
    ],
  },
]

export default function ConversationColumnRestorePosition() {
  const [openId, setOpenId] = useState(threads[0].id)
  const [saved, setSaved] = useState<Record<string, number | undefined>>({})
  const thread = threads.find(({ id }) => id === openId) ?? threads[0]
  const position = saved[thread.id]

  const remember = ({ scrollTop, pinned }: ScrollPosition) =>
    setSaved((positions) => ({
      ...positions,
      [thread.id]: pinned ? undefined : Math.round(scrollTop),
    }))

  return (
    <div className="grid w-full max-w-xl gap-2">
      <div className="flex items-center justify-between gap-3">
        <SegmentedControl
          aria-label="Conversa aberta"
          size="compact"
          value={openId}
          onValueChange={(next) => next && setOpenId(next)}
        >
          {threads.map(({ id, title }) => (
            <SegmentedControlItem key={id} value={id}>
              {title}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
        <span className="text-xs text-muted-foreground tabular-nums">
          {position === undefined ? "Abre no fim" : `Volta a ${position}px`}
        </span>
      </div>
      <div className="flex h-52 flex-col overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
        <ConversationColumn
          key={thread.id}
          label={`Conversa sobre ${thread.title}`}
          initialScroll={position ?? "end"}
          onScrollSettle={remember}
        >
          {thread.turns.map((turn) => (
            <Fragment key={turn.ask}>
              <UserMessage text={turn.ask} />
              <AgentMessage agentName="Loja virtual">
                <p>{turn.answer}</p>
              </AgentMessage>
            </Fragment>
          ))}
        </ConversationColumn>
      </div>
    </div>
  )
}
