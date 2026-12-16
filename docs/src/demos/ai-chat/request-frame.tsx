import { useState } from "react"

import {
  RequestActions,
  RequestButton,
  RequestCard,
  RequestDescription,
  RequestFrame,
  RequestTitle,
} from "@/components/ui/ai-chat/request-frame"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"
import { Button } from "@/components/ui/button"

type Status = "pending" | "approved" | "rejected"

const request = "Run the ads only at peak hours"

const announcements: Record<Status, string> = {
  pending: "Decision undone. The request is waiting for your answer again.",
  approved: "Approved. The ads run from 18:00 to 22:00 starting tomorrow.",
  rejected: "Declined. The ads keep running all day.",
}

export default function RequestFrameDemo() {
  const [status, setStatus] = useState<Status>("pending")

  return (
    <div className="w-full max-w-lg">
      <RequestFrame
        slot="peak-hours"
        status={status}
        label="Approval needed"
        summary={request}
        resolved={status !== "pending"}
        announcement={announcements[status]}
        resolution={
          status !== "pending" && (
            <div className="flex items-center gap-2">
              <ApprovalRecord
                status={status}
                action="run the ads only at peak hours"
                className="min-w-0 flex-1"
              />
              <Button
                size="xs"
                variant="quiet"
                onClick={() => setStatus("pending")}
              >
                Undo
              </Button>
            </div>
          )
        }
      >
        <RequestTitle>{request}</RequestTitle>
        <RequestDescription>
          From 18:00 to 22:00, when Lumi Cosmetics' audience buys the most
        </RequestDescription>
        <RequestCard className="px-3 py-2.5 text-[13px] leading-[18px]">
          Holiday Kit campaign, 3 ad sets
        </RequestCard>
        <RequestActions
          start={
            <RequestButton look="ghost" onClick={() => setStatus("rejected")}>
              Decline
            </RequestButton>
          }
        >
          <RequestButton look="primary" onClick={() => setStatus("approved")}>
            Approve
          </RequestButton>
        </RequestActions>
      </RequestFrame>
    </div>
  )
}
