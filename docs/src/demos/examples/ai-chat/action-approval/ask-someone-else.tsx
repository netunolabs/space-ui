import { IconLink, IconUser } from "@tabler/icons-react"
import { useState } from "react"

import {
  ActionApproval,
  ApprovalFacts,
  type ApprovalStatus,
} from "@/components/ui/ai-chat/action-approval"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"

const approvers = [
  { id: "bruno", name: "Bruno Costa", label: "Bruno Costa, gestor de mídia" },
  { id: "lumi", name: "Lumi Cosméticos", label: "A Lumi Cosméticos, por link" },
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
        summary="Subir o lance do Remarketing de carrinho"
        title="Subir o lance máximo do Remarketing de carrinho para R$ 4,50"
        audience={
          waitingFor
            ? `Pedido enviado para ${waitingFor.name}. Você recebe um aviso quando houver resposta.`
            : "Vale para os 3 anúncios do conjunto, a partir de agora"
        }
        approveLabel="Subir o lance"
        denyLabel="Manter R$ 3,20"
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
            action="subir o lance do Remarketing de carrinho"
          />
        }
      >
        <ApprovalFacts
          items={[
            { label: "Lance hoje", value: "R$ 3,20" },
            { label: "Proposto", value: "R$ 4,50" },
            { label: "Gasto a mais", value: "até R$ 90 por dia" },
          ]}
        />
      </ActionApproval>
    </div>
  )
}
