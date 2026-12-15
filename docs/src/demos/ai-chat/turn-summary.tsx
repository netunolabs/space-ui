import { IconCalendarTime } from "@tabler/icons-react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { ReasoningRow } from "@/components/ui/ai-chat/reasoning-row"
import { StepsSummary } from "@/components/ui/ai-chat/steps-summary"
import { TurnSummary } from "@/components/ui/ai-chat/turn-summary"
import { WorkRow } from "@/components/ui/ai-chat/work-row"

export default function TurnSummaryDemo() {
  return (
    <div className="w-full max-w-xl">
      <TurnSummary duration={88}>
        <ReasoningRow duration={4}>
          <p>
            Seis posts na semana, sem repetir formato em dias seguidos. Quinta e
            sexta à noite rendem mais salvamentos.
          </p>
        </ReasoningRow>
        <StepsSummary
          segments={[
            { verb: "Leu", object: "32 posts do @lumicosmeticos" },
            { verb: "Consultou", object: "métricas de 12 posts" },
          ]}
        />
        <StepsSummary
          segments={[
            { verb: "Pesquisou", object: "3 termos" },
            { verb: "Abriu", object: "5 páginas" },
          ]}
        />
        <WorkRow
          icon={IconCalendarTime}
          verb="Montou"
          object="o calendário de 14 a 20 dez"
          duration={21}
        />
      </TurnSummary>
      <AgentMessage agentName="Community manager" hue="netuno">
        <p>
          Pronto. Montei o calendário de 14 a 20 de dezembro com 6 posts: 3
          carrosséis, 2 Reels e 1 post do Kit Natal.
        </p>
      </AgentMessage>
    </div>
  )
}
