import { useEffect, useRef, useState } from "react"

import { ActionReceipt } from "@/components/ui/ai-chat/action-receipt"
import {
  type BudgetLine,
  BudgetProposal,
  type BudgetStatus,
} from "@/components/ui/ai-chat/budget-proposal"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"

const proposal: BudgetLine[] = [
  { id: "search", name: "Gift search", current: 400, proposed: 650 },
  { id: "display", name: "Brand display", current: 450, proposed: 200 },
  { id: "shopping", name: "Shopping", current: 500, proposed: 500 },
]

const firstTry: BudgetLine[] = [
  { ...proposal[0], result: "applied" },
  {
    ...proposal[1],
    result: "failed",
    reason: "Google Ads rejected it: the campaign is paused for review.",
  },
  proposal[2],
]

const announcements: Partial<Record<BudgetStatus, string>> = {
  applied: "Budget changed in Google Ads.",
  declined: "Nothing changed in Google Ads.",
}

export default function BudgetProposalPartial() {
  const [status, setStatus] = useState<BudgetStatus>("proposed")
  const [lines, setLines] = useState(proposal)
  const [undoneAt, setUndoneAt] = useState<Date>()
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const apply = (next: BudgetStatus) => {
    setStatus("applying")
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      if (next === "partial") setLines(firstTry)
      setStatus(next)
    }, 900)
  }

  return (
    <div className="w-full max-w-2xl">
      <BudgetProposal
        status={status}
        summary="Move $250/day to Gift search"
        title="Move $250/day from Brand display to Gift search"
        reason="Search converts 4 times more this week. Google Ads data from today, 9:10."
        lines={lines}
        error="The cut to Brand display didn't go in; the increase to Gift search did."
        onApprove={() => apply("partial")}
        onRetry={() => apply("applied")}
        onUndo={() => {
          setUndoneAt(new Date())
          setStatus("declined")
        }}
        onDecline={() => setStatus("declined")}
        announcement={
          undoneAt
            ? "Undone. Gift search is back to $400/day."
            : announcements[status]
        }
        resolution={
          status === "applied" || undoneAt ? (
            <ActionReceipt
              status={undoneAt ? "undone" : "done"}
              undoneAt={undoneAt}
              meta={undoneAt ? undefined : "Approved by you"}
            >
              {undoneAt
                ? "Gift search back to $400/day"
                : "Budget changed in Google Ads"}
            </ActionReceipt>
          ) : (
            <ApprovalRecord
              status="rejected"
              action="move $250/day to Gift search"
            />
          )
        }
      />
    </div>
  )
}
