import { useState } from "react"

import { ChatProse } from "@/components/ui/ai-chat/chat-prose"
import {
  PlanReview,
  type PlanStatus,
} from "@/components/ui/ai-chat/plan-review"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"

const weeks = [
  {
    title: "Semana 1, 5 a 11 de janeiro",
    posts: [
      "Seg: carrossel com a rotina de pele pós-festas",
      "Qua: Reels do sérum com antes e depois",
      "Sex: enquete nos Stories sobre a meta de cuidado do ano",
    ],
  },
  {
    title: "Semana 2, 12 a 18 de janeiro",
    posts: [
      "Seg: post com a dermatologista parceira",
      "Qua: Reels de 3 erros comuns no verão",
      "Sex: caixinha de perguntas nos Stories",
    ],
  },
  {
    title: "Semana 3, 19 a 25 de janeiro",
    posts: [
      "Seg: carrossel do protetor com cor",
      "Qua: Reels de clientes com o Kit Natal",
      "Sex: post de liquidação do estoque de dezembro",
    ],
  },
  {
    title: "Semana 4, 26 a 31 de janeiro",
    posts: [
      "Seg: bastidores da fábrica em Reels",
      "Qua: carrossel com os mais vendidos do mês",
      "Sex: anúncio do lançamento de fevereiro",
    ],
  },
]

export default function PlanReviewLongPlan() {
  const [status, setStatus] = useState<PlanStatus>("pending")

  return (
    <div className="w-full max-w-xl">
      <PlanReview
        status={status}
        summary="Calendário de janeiro, 12 posts"
        title="Posso agendar o calendário de janeiro?"
        planLabel="Calendário de janeiro"
        impact="Vai agendar 12 posts no Instagram @lumicosmeticos, sempre às 18h"
        approveLabel="Agendar 12 posts"
        adjustLabel="Mudar o calendário"
        onApprove={() => setStatus("approved")}
        onAdjust={() => setStatus("adjusting")}
        resolution={
          <ApprovalRecord
            status="approved"
            action="agendar 12 posts de janeiro"
          />
        }
      >
        <ChatProse>
          {weeks.map((week) => (
            <section key={week.title}>
              <p>
                <strong>{week.title}</strong>
              </p>
              <ol>
                {week.posts.map((post) => (
                  <li key={post}>{post}</li>
                ))}
              </ol>
            </section>
          ))}
        </ChatProse>
      </PlanReview>
    </div>
  )
}
