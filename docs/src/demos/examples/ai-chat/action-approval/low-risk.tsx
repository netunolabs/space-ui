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
    value: "Ganhe 10 mil seguidores hoje, link na bio",
  },
  { label: "@ganhe.ja", value: "Pix de R$ 500 para os 100 primeiros" },
  { label: "@ofertas_br", value: "Kit Natal por R$ 19 só aqui: link" },
]

const announcements: Partial<Record<ApprovalStatus, string>> = {
  approved: "Aprovado. Os 3 comentários foram ocultados.",
  declined: "Recusado. Os comentários continuam visíveis.",
}

const summary = [
  { label: "Post", value: "Reels do Kit Natal, de ontem" },
  { label: "Comentários", value: "3, todos com link para fora" },
  { label: "Quem vê", value: "Só quem escreveu, depois de ocultar" },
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
        summary="Ocultar 3 comentários com spam"
        title="Ocultar 3 comentários com spam no Instagram"
        audience="Os comentários somem para os seguidores; dá para mostrar de novo"
        approveLabel="Ocultar 3 comentários"
        denyLabel="Deixar como está"
        extraAction={{
          label: showAll ? "Ver resumo" : "Ver comentários",
          icon: showAll ? IconListDetails : IconList,
          onClick: () => setShowAll((current) => !current),
        }}
        dontAskAgain={{
          label: "Não perguntar de novo para ocultar spam nesta conversa",
          checked: dontAsk,
          onCheckedChange: setDontAsk,
        }}
        onApprove={() => setStatus("approved")}
        onDeny={() => setStatus("declined")}
        announcement={announcements[status]}
        resolution={
          <ApprovalRecord
            status={status === "approved" ? approvedAs : "rejected"}
            action="ocultar comentários com spam"
          />
        }
      >
        <ApprovalFacts items={showAll ? spam : summary} />
      </ActionApproval>
    </div>
  )
}
