import { IconBrandInstagram, IconSearch } from "@tabler/icons-react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import {
  formatCurrency,
  formatPercent,
} from "@/components/ui/ai-chat/chat-format"
import { ChatTime } from "@/components/ui/ai-chat/chat-time"
import { ConversationColumn } from "@/components/ui/ai-chat/conversation-column"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { WorkRow } from "@/components/ui/ai-chat/work-row"
import { WorkingIndicator } from "@/components/ui/ai-chat/working-indicator"

const now = "2026-12-10T14:40:00-03:00"
const yesterday = "2026-12-09T18:40:00-03:00"

const topics = [
  {
    title: "Presente de última hora.",
    text: `A busca por “presente de natal” subiu ${formatPercent(38)} nesta semana.`,
  },
  {
    title: "Bastidores da embalagem.",
    text: "Posts de bastidores tiveram 2,1 vezes mais salvamentos em novembro.",
  },
  {
    title: "Rotina de verão.",
    text: "Protetor e hidratante aparecem juntos em 1 de cada 4 buscas de skincare.",
  },
  {
    title: `Amigo secreto até ${formatCurrency(100, { cents: false })}.`,
    text: "O kit menor cabe na faixa mais buscada.",
  },
  {
    title: "Dúvidas de prazo.",
    text: "7 dos 48 comentários de ontem perguntavam se chega antes do dia 24.",
  },
]

export default function ConversationColumnDemo() {
  return (
    <div className="flex h-[440px] w-full max-w-xl flex-col overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
      <ConversationColumn label="Conversa com Pesquisa de pauta" working>
        <UserMessage text="Me traz pautas para a semana do Natal" />
        <WorkRow
          icon={IconSearch}
          verb="Leu"
          object="120 buscas sobre presentes de Natal"
        />
        <AgentMessage agentName="Pesquisa de pauta">
          <p>Separei 5 pautas, da mais forte para a mais fraca:</p>
          <ol>
            {topics.map((topic) => (
              <li key={topic.title}>
                <b>{topic.title}</b> {topic.text}
              </li>
            ))}
          </ol>
        </AgentMessage>
        <ChatTime
          date={yesterday}
          format="relative"
          now={now}
          className="px-2"
        />
        <UserMessage text="Quais dessas rendem um Reels para sexta?" />
        <WorkRow
          icon={IconBrandInstagram}
          verb="Viu"
          object="18 Reels de marcas parecidas"
        />
        <AgentMessage agentName="Pesquisa de pauta">
          <p>
            Bastidores da embalagem é a mais forte para Reels: os vídeos de
            marcas parecidas montando kits tiveram o dobro de compartilhamentos.
          </p>
        </AgentMessage>
        <WorkingIndicator />
      </ConversationColumn>
    </div>
  )
}
