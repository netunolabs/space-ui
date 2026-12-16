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
    name: "Buyer lookalikes",
    current: 480,
    previous: 400,
    proposed: 600,
  },
  {
    id: "interests",
    name: "Beauty interests",
    current: 500,
    proposed: 300,
  },
]

const refreshed: BudgetLine[] = [
  {
    id: "lookalike",
    name: "Buyer lookalikes",
    current: 480,
    proposed: 600,
  },
  {
    id: "interests",
    name: "Beauty interests",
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
        summary="Boost Buyer lookalikes"
        title={
          stale
            ? "Move $200/day from Interests to Buyer lookalikes"
            : "Move $120/day from Interests to Buyer lookalikes"
        }
        lines={lines}
        stale={stale ? "Bruno changed Lookalikes at 11:05." : undefined}
        onRefresh={() => setLines(refreshed)}
        limit={{ monthly: 25000, usedPercent: 64 }}
        onApprove={() => setStatus("applied")}
        onDecline={() => setStatus("declined")}
        resolution={
          <ApprovalRecord
            status={status === "applied" ? "approved" : "rejected"}
            action="boost Buyer lookalikes"
          />
        }
      />
    </div>
  )
}
