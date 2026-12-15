import { IconSend } from "@tabler/icons-react"

import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { WorkRow, WorkRowPill } from "@/components/ui/ai-chat/work-row"

export default function AgentMessageWithSpeaker() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <WorkRow
        icon={IconSend}
        verb="Passou o orçamento para a"
        object={
          <WorkRowPill>
            <AgentAvatar hue="mare" size={14} />
            Mídia paga
          </WorkRowPill>
        }
      />
      <AgentMessage
        agentName="Mídia paga"
        hue="mare"
        showSpeaker
        time="2026-12-10T10:05:00-03:00"
      >
        <p>
          Assumo daqui. Com R$ 1.200 por semana, dá para manter o remarketing de
          carrinho e testar um público novo de quem procura presentes.
        </p>
      </AgentMessage>
    </div>
  )
}
