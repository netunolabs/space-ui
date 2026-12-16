import { IconBrandGoogle } from "@tabler/icons-react"
import { useState } from "react"

import { ChatProse } from "@/components/ui/ai-chat/chat-prose"
import {
  PlanReview,
  type PlanStatus,
} from "@/components/ui/ai-chat/plan-review"
import { WorkRow } from "@/components/ui/ai-chat/work-row"

export default function PlanReviewConfirmation() {
  const [status, setStatus] = useState<PlanStatus>("pending")

  return (
    <div className="w-full max-w-xl">
      <PlanReview
        status={status}
        summary="Google Ads for January, $36K"
        planLabel="Google Ads plan"
        impact="Will create 2 campaigns in Google Ads and use up to $1,200/day"
        confirmation={{
          title: "Approve $36K in January?",
          description:
            "These are 2 new campaigns in Google Ads, from January 1 to 31, with up to $1,200 a day.",
          confirmLabel: "Approve and create",
          cancelLabel: "Review again",
        }}
        onApprove={() => setStatus("approved")}
        onAdjust={() => setStatus("adjusting")}
        resolution={
          <WorkRow
            icon={IconBrandGoogle}
            status="running"
            verb="Creating"
            object="2 campaigns in Google Ads"
          />
        }
      >
        <ChatProse>
          <ol>
            <li>Search for “skincare gift kit”: $700/day</li>
            <li>Shopping with the 20 best-selling products: $500/day</li>
          </ol>
          <p>Both stop on their own if the cost per purchase goes above $45.</p>
        </ChatProse>
      </PlanReview>
    </div>
  )
}
