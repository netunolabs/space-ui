import { useState } from "react"

import {
  type BudgetLine,
  BudgetProposal,
  type BudgetStatus,
} from "@/components/ui/ai-chat/budget-proposal"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"

const increase: BudgetLine[] = [
  { id: "holiday", name: "Holiday 2026, sales", current: 900, proposed: 1300 },
  { id: "cart", name: "Abandoned cart", current: 300, proposed: 450 },
]

export default function BudgetProposalOverLimit() {
  const [status, setStatus] = useState<BudgetStatus>("proposed")
  const [sentAt, setSentAt] = useState(() => new Date())
  const [reminded, setReminded] = useState(false)

  return (
    <div className="w-full max-w-2xl">
      <BudgetProposal
        status={status}
        summary="Increase by $550/day until the holidays"
        title="Increase the holiday campaigns by $550/day until Dec 24"
        reason="Both have spent their whole budget before 16:00 since Monday, with CPA below target."
        lines={increase}
        totalNote="+$7,700 until Dec 24"
        limit={{ monthly: 40000, usedPercent: 94 }}
        overLimit={{
          approver: "Carla Mendes",
          message:
            "This is over your approval limit of up to $300/day more. Above that, Carla Mendes approves.",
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
            action="increase the holiday campaigns"
          />
        }
      />
    </div>
  )
}
