import { IconLink, IconUser } from "@tabler/icons-react"
import { useState } from "react"

import {
  ActionApproval,
  ApprovalFacts,
  type ApprovalStatus,
} from "@/components/ui/ai-chat/action-approval"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"

const approvers = [
  { id: "bruno", name: "Bruno Costa", label: "Bruno Costa, media manager" },
  { id: "lumi", name: "Lumi Cosmetics", label: "Lumi Cosmetics, by link" },
]

export default function ActionApprovalAskSomeoneElse() {
  const [status, setStatus] = useState<ApprovalStatus>("pending")
  const [waitingFor, setWaitingFor] = useState<{ name: string; sentAt: Date }>()
  const [reminded, setReminded] = useState(false)

  const delegate = (id: string) => {
    const approver = approvers.find((item) => item.id === id)
    if (!approver) return
    setWaitingFor({ name: approver.name, sentAt: new Date() })
    setStatus("waiting")
  }

  const cancel = () => {
    setWaitingFor(undefined)
    setReminded(false)
    setStatus("pending")
  }

  return (
    <div className="w-full max-w-xl">
      <ActionApproval
        status={status}
        summary="Raise the Cart remarketing bid"
        title="Raise the Cart remarketing max bid to $4.50"
        audience={
          waitingFor
            ? `Request sent to ${waitingFor.name}. You get a notice when there is an answer.`
            : "Applies to the 3 ads in the ad set, starting now"
        }
        approveLabel="Raise the bid"
        denyLabel="Keep $3.20"
        delegates={approvers.map(({ id, label }) => ({
          id,
          label,
          icon: id === "lumi" ? IconLink : IconUser,
        }))}
        onDelegate={delegate}
        waitingFor={waitingFor}
        reminded={reminded}
        onRemind={() => setReminded(true)}
        onCancelRequest={cancel}
        onApprove={() => setStatus("approved")}
        onDeny={() => setStatus("declined")}
        resolution={
          <ApprovalRecord
            status={status === "approved" ? "approved" : "rejected"}
            action="raise the Cart remarketing bid"
          />
        }
      >
        <ApprovalFacts
          items={[
            { label: "Bid today", value: "$3.20" },
            { label: "Proposed", value: "$4.50" },
            { label: "Extra spend", value: "up to $90 a day" },
          ]}
        />
      </ActionApproval>
    </div>
  )
}
