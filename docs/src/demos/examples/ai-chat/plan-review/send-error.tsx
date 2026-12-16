import { useEffect, useRef, useState } from "react"

import { ChatProse } from "@/components/ui/ai-chat/chat-prose"
import {
  PlanReview,
  type PlanStatus,
} from "@/components/ui/ai-chat/plan-review"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"

export default function PlanReviewSendError() {
  const [status, setStatus] = useState<PlanStatus>("pending")
  const failedOnce = useRef(false)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const send = () => {
    setStatus("resolving")
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setStatus(failedOnce.current ? "approved" : "error")
      failedOnce.current = true
    }, 800)
  }

  return (
    <div className="w-full max-w-xl">
      <PlanReview
        status={status}
        summary="Automatic replies in direct messages"
        title="Can I answer delivery questions in direct messages on my own?"
        planLabel="Reply rules"
        onApprove={send}
        onRetry={send}
        onAdjust={() => setStatus("adjusting")}
        announcement={
          status === "approved"
            ? "Plan approved. The automatic replies start now."
            : undefined
        }
        resolution={
          <ApprovalRecord
            status="approved"
            action="answer delivery questions on its own"
          />
        }
      >
        <ChatProse>
          <ul>
            <li>
              I only answer questions about delivery times, shipping and
              tracking.
            </li>
            <li>
              I use the order's tracking code when the person sends the number.
            </li>
            <li>
              Exchanges, defects and complaints go to support, with no reply
              from me.
            </li>
          </ul>
        </ChatProse>
      </PlanReview>
    </div>
  )
}
