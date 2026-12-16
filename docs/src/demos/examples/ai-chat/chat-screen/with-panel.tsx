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
  { week: "Nov 1 – 7", spend: 1840, roas: 3.1 },
  { week: "Nov 8 – 14", spend: 2120, roas: 2.8 },
  { week: "Nov 15 – 21", spend: 2960, roas: 3.6 },
  { week: "Nov 22 – 30", spend: 3500, roas: 4.2 },
]

const table = (
  <table className="w-full text-left tabular-nums">
    <thead className="text-xs text-muted-foreground">
      <tr>
        <th className="py-1 font-normal">Week</th>
        <th className="py-1 font-normal">Spend</th>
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
            agent={{ name: "Paid media", hue: "tide" }}
            title="November close"
          />
        }
        panel={
          <SidePanel
            items={[
              {
                value: "weeks",
                label: "November by week",
                icon: IconTable,
                content: table,
              },
            ]}
          />
        }
        panelLayout={{ defaultOpen: true }}
        composer={
          <Composer
            label="Message to Paid media"
            placeholder="Ask about the campaigns…"
            shortcut={null}
          />
        }
      >
        <ConversationColumn label="Conversation with Paid media">
          <AgentMessage agentName="Paid media">
            <p>
              November closed with {formatCurrency(10_420, { cents: false })} in
              spend and a ROAS of {formatNumber(3.5)}. Black Friday week pulled
              the average up: the table is in the side panel.
            </p>
          </AgentMessage>
        </ConversationColumn>
      </ChatScreen>
    </div>
  )
}
