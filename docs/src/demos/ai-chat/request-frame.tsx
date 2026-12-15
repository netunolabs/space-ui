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

const request = "Rodar os anúncios só no horário de pico"

const announcements: Record<Status, string> = {
  pending: "Decisão desfeita. O pedido espera sua resposta de novo.",
  approved: "Aprovado. Os anúncios rodam das 18h às 22h a partir de amanhã.",
  rejected: "Recusado. Os anúncios continuam rodando o dia inteiro.",
}

export default function RequestFrameDemo() {
  const [status, setStatus] = useState<Status>("pending")

  return (
    <div className="w-full max-w-lg">
      <RequestFrame
        slot="peak-hours"
        status={status}
        label="Aprovação necessária"
        summary={request}
        resolved={status !== "pending"}
        announcement={announcements[status]}
        resolution={
          status !== "pending" && (
            <div className="flex items-center gap-2">
              <ApprovalRecord
                status={status}
                action="rodar os anúncios só no horário de pico"
                className="min-w-0 flex-1"
              />
              <Button
                size="xs"
                variant="quiet"
                onClick={() => setStatus("pending")}
              >
                Desfazer
              </Button>
            </div>
          )
        }
      >
        <RequestTitle>{request}</RequestTitle>
        <RequestDescription>
          Das 18h às 22h, quando o público da Lumi Cosméticos mais compra
        </RequestDescription>
        <RequestCard className="px-3 py-2.5 text-[13px] leading-[18px]">
          Campanha Kit Natal, 3 conjuntos de anúncios
        </RequestCard>
        <RequestActions
          start={
            <RequestButton look="ghost" onClick={() => setStatus("rejected")}>
              Recusar
            </RequestButton>
          }
        >
          <RequestButton look="primary" onClick={() => setStatus("approved")}>
            Aprovar
          </RequestButton>
        </RequestActions>
      </RequestFrame>
    </div>
  )
}
