import { IconBrandGoogle } from "@tabler/icons-react"
import { useState } from "react"

import { ChatProse } from "@/components/ui/ai-chat/chat-prose"
import {
  PlanReview,
  type PlanStatus,
} from "@/components/ui/ai-chat/plan-review"
import { WorkRow } from "@/components/ui/ai-chat/work-row"

export default function PlanReviewConfirmation() {
  const [status, setStatus] = useState<PlanStatus>("pending")

  return (
    <div className="w-full max-w-xl">
      <PlanReview
        status={status}
        summary="Google Ads de janeiro, R$ 36 mil"
        planLabel="Plano de Google Ads"
        impact="Vai criar 2 campanhas no Google Ads e usar até R$ 1.200/dia"
        confirmation={{
          title: "Aprovar R$ 36 mil em janeiro?",
          description:
            "São 2 campanhas novas no Google Ads, de 1º a 31 de janeiro, com até R$ 1.200 por dia.",
          confirmLabel: "Aprovar e criar",
          cancelLabel: "Revisar de novo",
        }}
        onApprove={() => setStatus("approved")}
        onAdjust={() => setStatus("adjusting")}
        resolution={
          <WorkRow
            icon={IconBrandGoogle}
            status="running"
            verb="Criando"
            object="2 campanhas no Google Ads"
          />
        }
      >
        <ChatProse>
          <ol>
            <li>Pesquisa por “kit skincare presente”: R$ 700/dia</li>
            <li>Shopping com os 20 produtos mais vendidos: R$ 500/dia</li>
          </ol>
          <p>As duas param sozinhas se o custo por compra passar de R$ 45.</p>
        </ChatProse>
      </PlanReview>
    </div>
  )
}
