import { IconTrendingDown } from "@tabler/icons-react"
import { useEffect, useRef, useState } from "react"

import { ActionReceipt } from "@/components/ui/ai-chat/action-receipt"
import {
  type BudgetLine,
  BudgetProposal,
  type BudgetStatus,
  type BudgetValues,
} from "@/components/ui/ai-chat/budget-proposal"
import { formatCurrency } from "@/components/ui/ai-chat/chat-format"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"

const lines: BudgetLine[] = [
  {
    id: "remarketing",
    name: "Cart remarketing",
    current: 300,
    proposed: 700,
  },
  { id: "reach", name: "Broad reach", current: 600, proposed: 200 },
  { id: "repurchase", name: "Repeat buyers", current: 300, proposed: 300 },
]

const usd = (value: number) => formatCurrency(value, { cents: false })

const changesOf = (values: BudgetValues) =>
  lines
    .filter((line) => values[line.id] !== line.current)
    .map((line) => ({
      label: line.name,
      value: `${usd(line.current)} → ${usd(values[line.id])}`,
    }))

const announcements: Partial<Record<BudgetStatus, string>> = {
  applied: "Budget changed in Meta Ads. You can undo it for 10 minutes.",
  declined: "Proposal declined. Nothing changed in Meta Ads.",
}

export default function BudgetProposalDemo() {
  const [status, setStatus] = useState<BudgetStatus>("proposed")
  const [applied, setApplied] = useState<{ at: Date; values: BudgetValues }>()
  const [undoneAt, setUndoneAt] = useState<Date>()
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const approve = (values: BudgetValues) => {
    setStatus("applying")
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setApplied({ at: new Date(), values })
      setStatus("applied")
    }, 900)
  }

  return (
    <div className="w-full max-w-2xl">
      <BudgetProposal
        status={status}
        summary="Move $400/day to Cart remarketing"
        title="Move $400/day from Broad reach to Cart remarketing"
        reason="In the last 7 days, remarketing had a CPA of $18.40, against $52.10 for broad reach. Meta Ads data from today, 14:20."
        lines={lines}
        effect={{
          label: "Expected effect: average CPA −8% (estimate)",
          icon: IconTrendingDown,
        }}
        limit={{ monthly: 40000, usedPercent: 78 }}
        announcement={announcements[status]}
        onApprove={approve}
        onDecline={() => setStatus("declined")}
        resolution={
          applied ? (
            <ActionReceipt
              status={undoneAt ? "undone" : "done"}
              meta={undoneAt ? undefined : "Approved by you"}
              undoUntil={applied.at.getTime() + 10 * 60_000}
              onUndo={() => setUndoneAt(new Date())}
              undoneAt={undoneAt}
              details={changesOf(applied.values)}
            >
              Budget changed in Meta Ads
            </ActionReceipt>
          ) : (
            <ApprovalRecord
              status="rejected"
              action="move $400/day to Cart remarketing"
            />
          )
        }
      />
    </div>
  )
}
