import { IconChartBar, IconMessageCircle } from "@tabler/icons-react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { StepsSummary } from "@/components/ui/ai-chat/steps-summary"
import { WorkRow } from "@/components/ui/ai-chat/work-row"

const posts = [
  { name: "carrossel Kit Natal", seconds: 2 },
  { name: "Reels Rotina da noite", seconds: 2 },
  { name: "post Sérum C" },
  { name: "Reels Presente em 3 passos", seconds: 3 },
  { name: "carrossel Guia de presentes", seconds: 2 },
  { name: "post Bastidores da fábrica" },
]

export default function StepsSummaryDemo() {
  return (
    <div className="w-full max-w-xl">
      <StepsSummary
        segments={[
          { verb: "Leu", object: "48 comentários" },
          { verb: "Consultou", object: "métricas de 6 posts" },
        ]}
      >
        <WorkRow
          icon={IconMessageCircle}
          verb="Leu"
          object="48 comentários do carrossel Kit Natal"
          duration={3}
        />
        {posts.map((post) => (
          <WorkRow
            key={post.name}
            icon={IconChartBar}
            verb="Consultou métricas do"
            object={post.name}
            duration={post.seconds}
          />
        ))}
      </StepsSummary>
      <AgentMessage agentName="Community manager" hue="netuno">
        <p>
          Os comentários do Kit Natal estão bons: 41 elogios, 5 perguntas sobre
          entrega e 2 reclamações de preço. Separei as 5 perguntas para
          responder hoje.
        </p>
      </AgentMessage>
    </div>
  )
}
