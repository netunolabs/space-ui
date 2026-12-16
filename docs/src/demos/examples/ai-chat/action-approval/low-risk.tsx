import { IconList, IconListDetails } from "@tabler/icons-react"
import { useState } from "react"

import {
  ActionApproval,
  ApprovalFacts,
  type ApprovalStatus,
} from "@/components/ui/ai-chat/action-approval"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"

const spam = [
  {
    label: "@promo.followers",
    value: "Get 10K followers today, link in bio",
  },
  { label: "@win.now", value: "$500 in cash for the first 100" },
  { label: "@top_deals", value: "Holiday Kit for $19 only here: link" },
]

const announcements: Partial<Record<ApprovalStatus, string>> = {
  approved: "Approved. The 3 comments were hidden.",
  declined: "Declined. The comments are still visible.",
}

const summary = [
  { label: "Post", value: "Holiday Kit Reel, from yesterday" },
  { label: "Comments", value: "3, all with an outside link" },
  { label: "Who sees it", value: "Only the author, once hidden" },
]

export default function ActionApprovalLowRisk() {
  const [status, setStatus] = useState<ApprovalStatus>("pending")
  const [dontAsk, setDontAsk] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const approvedAs = dontAsk ? "approved-session" : "approved"

  return (
    <div className="w-full max-w-xl">
      <ActionApproval
        status={status}
        summary="Hide 3 spam comments"
        title="Hide 3 spam comments on Instagram"
        audience="The comments disappear for followers; you can show them again"
        approveLabel="Hide 3 comments"
        denyLabel="Leave as is"
        extraAction={{
          label: showAll ? "View summary" : "View comments",
          icon: showAll ? IconListDetails : IconList,
          onClick: () => setShowAll((current) => !current),
        }}
        dontAskAgain={{
          label: "Don't ask again to hide spam in this conversation",
          checked: dontAsk,
          onCheckedChange: setDontAsk,
        }}
        onApprove={() => setStatus("approved")}
        onDeny={() => setStatus("declined")}
        announcement={announcements[status]}
        resolution={
          <ApprovalRecord
            status={status === "approved" ? approvedAs : "rejected"}
            action="hide spam comments"
          />
        }
      >
        <ApprovalFacts items={showAll ? spam : summary} />
      </ActionApproval>
    </div>
  )
}
