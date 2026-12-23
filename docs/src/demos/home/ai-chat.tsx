import { IconBrandMeta } from "@tabler/icons-react"
import { useEffect, useRef, useState } from "react"

import {
  ActionApproval,
  type ApprovalChoice,
  ApprovalPost,
  type ApprovalStatus,
} from "@/components/ui/ai-chat/action-approval"
import { ActionReceipt } from "@/components/ui/ai-chat/action-receipt"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"

const ACTION = "activate the ad"

export default function ChatPreview() {
  const [status, setStatus] = useState<ApprovalStatus>("pending")
  const [choice, setChoice] = useState<ApprovalChoice>()
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const answer = (next: ApprovalChoice, done: ApprovalStatus) => {
    setChoice(next)
    setStatus("resolving")
    timer.current = window.setTimeout(() => setStatus(done), 700)
  }

  return (
    <div className="p-4 text-sm">
      <p className="mb-3">
        Sales from abandoned carts are up. I made an ad for them:
      </p>
      <ActionApproval
        status={status}
        choice={choice}
        summary="Activate the ad on Meta Ads"
        title="Activate the ad at $150 a day"
        audience="To 38,000 people who left their cart"
        approveLabel="Activate ad"
        denyLabel="Not now"
        onApprove={() => answer("approve", "approved")}
        onDeny={() => answer("deny", "declined")}
        resolution={
          status === "approved" ? (
            <>
              <ApprovalRecord status="approved" action={ACTION} />
              <ActionReceipt>The ad is live on Meta Ads</ActionReceipt>
            </>
          ) : (
            <ApprovalRecord status="rejected" action={ACTION} />
          )
        }
      >
        <ApprovalPost
          images={[{ src: "/scenery/calm-sea.jpg", alt: "Calm sea at dawn" }]}
          icon={IconBrandMeta}
          meta="@lumicosmetics · Feed and Stories"
          caption="Free shipping on the Holiday Kit until Sunday."
        />
      </ActionApproval>
    </div>
  )
}
