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
  { id: "reels", name: "Holiday Kit Reels", current: 250, proposed: 450 },
  { id: "stories", name: "Offer Stories", current: 200, proposed: 150 },
  { id: "catalog", name: "Store catalog", current: 350, proposed: 200 },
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
        summary="Move $200/day to the Holiday Kit Reels"
        title="Move $200/day from Stories and Catalog to the Holiday Kit Reels"
        reason="Reels bring 3 times more store visits per dollar spent. Meta Ads data from the last 14 days."
        lines={lines}
        value={values}
        onValueChange={setValues}
        totalNote={
          total === current
            ? "same as today"
            : `${formatCurrency(total - current, { signed: true, cents: false })} a day`
        }
        onApprove={() => setStatus("applied")}
        onDecline={() => setStatus("declined")}
        resolution={
          <ApprovalRecord
            status={status === "applied" ? "approved" : "rejected"}
            action="change the budget of Reels, Stories and Catalog"
          />
        }
      />
    </div>
  )
}
