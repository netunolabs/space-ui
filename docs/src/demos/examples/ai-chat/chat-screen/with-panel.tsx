import { IconTable } from "@tabler/icons-react"

import { AgentHeader } from "@/components/ui/ai-chat/agent-header"
import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import {
  formatCurrency,
  formatNumber,
} from "@/components/ui/ai-chat/chat-format"
import { ChatScreen } from "@/components/ui/ai-chat/chat-screen"
import { Composer } from "@/components/ui/ai-chat/composer"
import { ConversationColumn } from "@/components/ui/ai-chat/conversation-column"
import { SidePanel } from "@/components/ui/ai-chat/side-panel"

const weeks = [
  { week: "1 a 7/11", spend: 1840, roas: 3.1 },
  { week: "8 a 14/11", spend: 2120, roas: 2.8 },
  { week: "15 a 21/11", spend: 2960, roas: 3.6 },
  { week: "22 a 30/11", spend: 3500, roas: 4.2 },
]

const table = (
  <table className="w-full text-left tabular-nums">
    <thead className="text-xs text-muted-foreground">
      <tr>
        <th className="py-1 font-normal">Semana</th>
        <th className="py-1 font-normal">Investido</th>
        <th className="py-1 font-normal">ROAS</th>
      </tr>
    </thead>
    <tbody>
      {weeks.map((row) => (
        <tr key={row.week} className="border-t border-border-subtle">
          <td className="py-1.5">{row.week}</td>
          <td className="py-1.5">{formatCurrency(row.spend)}</td>
          <td className="py-1.5">{formatNumber(row.roas)}</td>
        </tr>
      ))}
    </tbody>
  </table>
)

export default function ChatScreenWithPanel() {
  return (
    <div className="h-[460px] w-full overflow-hidden rounded-xl ring-1 ring-border">
      <ChatScreen
        pageShortcuts={false}
        header={
          <AgentHeader
            agent={{ name: "Mídia paga", hue: "mare" }}
            title="Fechamento de novembro"
          />
        }
        panel={
          <SidePanel
            items={[
              {
                value: "semanas",
                label: "Novembro por semana",
                icon: IconTable,
                content: table,
              },
            ]}
          />
        }
        panelLayout={{ defaultOpen: true }}
        composer={
          <Composer
            label="Mensagem para Mídia paga"
            placeholder="Pergunte sobre as campanhas…"
            shortcut={null}
          />
        }
      >
        <ConversationColumn label="Conversa com Mídia paga">
          <AgentMessage agentName="Mídia paga">
            <p>
              Novembro fechou com {formatCurrency(10_420, { cents: false })}{" "}
              investidos e ROAS de {formatNumber(3.5)}. A semana da Black Friday
              puxou a média: a tabela está no painel ao lado.
            </p>
          </AgentMessage>
        </ConversationColumn>
      </ChatScreen>
    </div>
  )
}
