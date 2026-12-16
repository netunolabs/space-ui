import { useEffect, useRef, useState } from "react"

import {
  ActionApproval,
  ApprovalFacts,
  type ApprovalStatus,
} from "@/components/ui/ai-chat/action-approval"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"

export default function ActionApprovalConfirmAndRetry() {
  const [status, setStatus] = useState<ApprovalStatus>("pending")
  const [error, setError] = useState<string>()
  const attempts = useRef(0)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const apply = () => {
    setStatus("resolving")
    setError(undefined)
    attempts.current += 1
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      if (attempts.current === 1) {
        setError(
          "Meta Ads didn't respond in time. Nothing changed in the campaign.",
        )
        setStatus("error")
      } else setStatus("approved")
    }, 900)
  }

  return (
    <div className="w-full max-w-xl">
      <ActionApproval
        status={status}
        choice="approve"
        summary="Holiday 2026 budget to $1,600/day"
        title="Increase the Holiday 2026 campaign budget to $1,600/day"
        audience="By Dec 24, total spend goes up by $5,600"
        approveLabel="Increase budget"
        denyLabel="Keep $1,200"
        confirmation={{
          title: "Increase to $1,600 a day?",
          description:
            "The Holiday 2026 campaign will spend $400 more a day on Meta Ads, until Dec 24.",
          confirmLabel: "Increase",
        }}
        error={error}
        onApprove={apply}
        onRetry={apply}
        onDeny={() => setStatus("declined")}
        announcement={
          status === "approved"
            ? "Approved. The Holiday 2026 campaign budget is now $1,600 a day."
            : undefined
        }
        resolution={
          <ApprovalRecord
            status={status === "approved" ? "approved" : "rejected"}
            action="increase the Holiday 2026 campaign budget"
          />
        }
      >
        <ApprovalFacts
          items={[
            { label: "Today", value: "$1,200 a day" },
            { label: "After", value: "$1,600 a day" },
            { label: "Monthly limit", value: "goes to 91% used" },
          ]}
        />
      </ActionApproval>
    </div>
  )
}
