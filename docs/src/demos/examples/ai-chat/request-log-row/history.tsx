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
    action: "responder as dúvidas de preço",
  },
  { id: "r2", status: "approved", action: "agendar o Reels do Kit Natal" },
  { id: "r3", status: "rejected", action: "pausar o conjunto Alcance amplo" },
  {
    id: "r4",
    status: "stopped",
    action: "subir o lance do remarketing",
    reason: "campanha pausada",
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
