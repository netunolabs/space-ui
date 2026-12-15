import { useState } from "react"

import {
  type BudgetLine,
  BudgetProposal,
  type BudgetStatus,
} from "@/components/ui/ai-chat/budget-proposal"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"

const outdated: BudgetLine[] = [
  {
    id: "lookalike",
    name: "Semelhantes a compradores",
    current: 480,
    previous: 400,
    proposed: 600,
  },
  {
    id: "interesses",
    name: "Interesses em beleza",
    current: 500,
    proposed: 300,
  },
]

const refreshed: BudgetLine[] = [
  {
    id: "lookalike",
    name: "Semelhantes a compradores",
    current: 480,
    proposed: 600,
  },
  {
    id: "interesses",
    name: "Interesses em beleza",
    current: 500,
    proposed: 380,
  },
]

export default function BudgetProposalStale() {
  const [status, setStatus] = useState<BudgetStatus>("proposed")
  const [lines, setLines] = useState(outdated)
  const stale = lines === outdated

  return (
    <div className="w-full max-w-2xl">
      <BudgetProposal
        status={status}
        summary="Reforçar os Semelhantes a compradores"
        title={
          stale
            ? "Levar R$ 200/dia dos Interesses para os Semelhantes a compradores"
            : "Levar R$ 120/dia dos Interesses para os Semelhantes a compradores"
        }
        lines={lines}
        stale={stale ? "Bruno mudou os Semelhantes às 11:05." : undefined}
        onRefresh={() => setLines(refreshed)}
        limit={{ monthly: 25000, usedPercent: 64 }}
        onApprove={() => setStatus("applied")}
        onDecline={() => setStatus("declined")}
        resolution={
          <ApprovalRecord
            status={status === "applied" ? "approved" : "rejected"}
            action="reforçar os Semelhantes a compradores"
          />
        }
      />
    </div>
  )
}
