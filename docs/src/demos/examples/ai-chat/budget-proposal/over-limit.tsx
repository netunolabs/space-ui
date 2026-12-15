import { useState } from "react"

import {
  type BudgetLine,
  BudgetProposal,
  type BudgetStatus,
} from "@/components/ui/ai-chat/budget-proposal"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"

const increase: BudgetLine[] = [
  { id: "natal", name: "Natal 2026, vendas", current: 900, proposed: 1300 },
  { id: "carrinho", name: "Carrinho abandonado", current: 300, proposed: 450 },
]

export default function BudgetProposalOverLimit() {
  const [status, setStatus] = useState<BudgetStatus>("proposed")
  const [sentAt, setSentAt] = useState(() => new Date())
  const [reminded, setReminded] = useState(false)

  return (
    <div className="w-full max-w-2xl">
      <BudgetProposal
        status={status}
        summary="Aumentar R$ 550/dia até o Natal"
        title="Aumentar as campanhas de Natal em R$ 550/dia até 24/12"
        reason="As duas gastam toda a verba antes das 16h desde segunda, com CPA abaixo da meta."
        lines={increase}
        totalNote="+R$ 7.700 até 24/12"
        limit={{ monthly: 40000, usedPercent: 94 }}
        overLimit={{
          approver: "Carla Mendes",
          message:
            "Passa do seu limite de aprovação, de até R$ 300/dia a mais. Acima disso, quem aprova é a Carla Mendes.",
        }}
        onRequestApproval={() => {
          setSentAt(new Date())
          setStatus("waiting")
        }}
        waitingFor={{ name: "Carla Mendes", sentAt }}
        reminded={reminded}
        onRemind={() => setReminded(true)}
        onCancelRequest={() => {
          setReminded(false)
          setStatus("proposed")
        }}
        onDecline={() => setStatus("declined")}
        resolution={
          <ApprovalRecord
            status="rejected"
            action="aumentar as campanhas de Natal"
          />
        }
      />
    </div>
  )
}
