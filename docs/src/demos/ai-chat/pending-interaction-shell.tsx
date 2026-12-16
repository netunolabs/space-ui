import { IconBrandInstagram } from "@tabler/icons-react"
import { type ReactNode, type Ref, useEffect, useRef, useState } from "react"

import { ApprovalPost } from "@/components/ui/ai-chat/action-approval"
import { RequestBanner } from "@/components/ui/ai-chat/request-banner"
import {
  RequestActions,
  RequestButton,
  RequestCard,
  RequestDescription,
  RequestTitle,
} from "@/components/ui/ai-chat/request-frame"
import {
  ApprovalRecord,
  type ApprovalRecordStatus,
} from "@/components/ui/ai-chat/request-record"

type RequestId = "publish" | "budget"

interface PendingRequest {
  id: RequestId
  label: string
  summary: string
  title: string
  description: string
  card?: ReactNode
  reject: string
  approve: string
  record: string
}

const requests: PendingRequest[] = [
  {
    id: "publish",
    label: "Approval needed",
    summary: "Publish to Instagram @lumicosmetics",
    title: "Publish to Instagram @lumicosmetics now",
    description: "Visible to 12.4K followers",
    card: (
      <ApprovalPost
        images={[
          {
            src: "/scenery/white-terraces.jpg",
            alt: "White limestone terraces at the edge of a lake",
          },
        ]}
        icon={IconBrandInstagram}
        meta="@lumicosmetics · Post with 1 image"
        caption="Last days for the Holiday Kit to arrive in time for dinner: orders by Dec 20 ship express. Link in bio. #LumiHolidayKit"
      />
    ),
    reject: "Don't publish",
    approve: "Publish 1 post",
    record: "publish to Instagram",
  },
  {
    id: "budget",
    label: "Budget proposal",
    summary: "Move $400/day to Cart remarketing",
    title: "Move $400/day from Broad reach to Cart remarketing",
    description:
      "In the last 7 days, remarketing sold at a CPA of $18.40, against $52.10 for broad reach.",
    reject: "Decline",
    approve: "Move the budget",
    record: "move the budget to remarketing",
  },
]

interface PendingBannerProps {
  request: PendingRequest
  open: boolean
  focusRef?: Ref<HTMLElement>
  onOpenChange: (open: boolean) => void
  onDecide: (status: ApprovalRecordStatus) => void
}

function PendingBanner({
  request,
  open,
  focusRef,
  onOpenChange,
  onDecide,
}: PendingBannerProps) {
  return (
    <RequestBanner
      ref={focusRef}
      tabIndex={-1}
      label={request.label}
      summary={request.summary}
      open={open}
      onOpenChange={onOpenChange}
      className="outline-none"
    >
      <RequestTitle>{request.title}</RequestTitle>
      <RequestDescription>{request.description}</RequestDescription>
      {request.card && <RequestCard>{request.card}</RequestCard>}
      <RequestActions
        start={
          <RequestButton look="ghost" onClick={() => onDecide("rejected")}>
            {request.reject}
          </RequestButton>
        }
      >
        <RequestButton look="primary" onClick={() => onDecide("approved")}>
          {request.approve}
        </RequestButton>
      </RequestActions>
    </RequestBanner>
  )
}

export default function PendingInteractionShellDemo() {
  const [decisions, setDecisions] = useState<
    Partial<Record<RequestId, ApprovalRecordStatus>>
  >({})
  const [open, setOpen] = useState<RequestId | null>("publish")
  const [last, setLast] = useState<RequestId>()
  const opened = useRef<HTMLElement>(null)
  const settled = useRef<HTMLDivElement>(null)
  const moveFocus = useRef(false)

  // The answered banner leaves with the focus: it goes to the next banner or, without one, to the decision record.
  useEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    ;(opened.current ?? settled.current)?.focus()
  })

  const decide = (id: RequestId, status: ApprovalRecordStatus) => {
    const next = requests.find(
      (other) => other.id !== id && !decisions[other.id],
    )
    setDecisions((all) => ({ ...all, [id]: status }))
    setOpen(next?.id ?? null)
    setLast(id)
    moveFocus.current = true
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      {requests.map(({ id, record }) => {
        const status = decisions[id]
        return (
          status && (
            <div
              key={id}
              ref={id === last ? settled : undefined}
              tabIndex={-1}
              className="outline-none"
            >
              <ApprovalRecord status={status} action={record} />
            </div>
          )
        )
      })}
      {requests
        .filter(({ id }) => !decisions[id])
        .map((request) => (
          <PendingBanner
            key={request.id}
            request={request}
            open={open === request.id}
            focusRef={open === request.id ? opened : undefined}
            onOpenChange={(isOpen) => setOpen(isOpen ? request.id : null)}
            onDecide={(status) => decide(request.id, status)}
          />
        ))}
    </div>
  )
}
