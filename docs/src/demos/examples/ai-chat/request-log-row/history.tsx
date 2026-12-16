import {
  ApprovalRecord,
  type ApprovalRecordStatus,
} from "@/components/ui/ai-chat/request-record"

type PastRequest = {
  id: string
  status: Exclude<ApprovalRecordStatus, "waiting">
  action: string
  reason?: string
}

const yesterday: PastRequest[] = [
  {
    id: "r1",
    status: "approved-session",
    action: "reply to the price questions",
  },
  { id: "r2", status: "approved", action: "schedule the Holiday Kit Reel" },
  { id: "r3", status: "rejected", action: "pause the Broad reach ad set" },
  {
    id: "r4",
    status: "stopped",
    action: "raise the remarketing bid",
    reason: "campaign paused",
  },
]

export default function RequestLogRowHistory() {
  return (
    <div className="grid w-full max-w-md gap-0.5">
      {yesterday.map((request) => (
        <ApprovalRecord
          key={request.id}
          status={request.status}
          action={request.action}
          reason={request.reason}
        />
      ))}
    </div>
  )
}
