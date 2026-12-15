import { useState } from "react"

import {
  type BudgetLine,
  BudgetProposal,
  type BudgetStatus,
  type BudgetValues,
} from "@/components/ui/ai-chat/budget-proposal"
import { formatCurrency } from "@/components/ui/ai-chat/chat-format"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"

const lines: BudgetLine[] = [
  { id: "reels", name: "Reels do Kit Natal", current: 250, proposed: 450 },
  { id: "stories", name: "Stories de oferta", current: 200, proposed: 150 },
  { id: "catalogo", name: "Catálogo da loja", current: 350, proposed: 200 },
]

export default function BudgetProposalAdjustValues() {
  const [status, setStatus] = useState<BudgetStatus>("proposed")
  const [values, setValues] = useState<BudgetValues>({})
  const total = lines.reduce(
    (sum, line) => sum + (values[line.id] ?? line.proposed),
    0,
  )
  const current = lines.reduce((sum, line) => sum + line.current, 0)

  return (
    <div className="w-full max-w-2xl">
      <BudgetProposal
        status={status}
        summary="Levar R$ 200/dia para os Reels do Kit Natal"
        title="Levar R$ 200/dia dos Stories e do Catálogo para os Reels do Kit Natal"
        reason="Os Reels trazem 3 vezes mais visitas à loja por real investido. Dados do Meta Ads dos últimos 14 dias."
        lines={lines}
        value={values}
        onValueChange={setValues}
        totalNote={
          total === current
            ? "o mesmo de hoje"
            : `${formatCurrency(total - current, { signed: true, cents: false })} por dia`
        }
        onApprove={() => setStatus("applied")}
        onDecline={() => setStatus("declined")}
        resolution={
          <ApprovalRecord
            status={status === "applied" ? "approved" : "rejected"}
            action="mudar a verba dos Reels, Stories e Catálogo"
          />
        }
      />
    </div>
  )
}
