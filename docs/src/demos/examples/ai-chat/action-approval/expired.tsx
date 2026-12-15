import { IconBrandTiktok } from "@tabler/icons-react"
import { useState } from "react"

import {
  ActionApproval,
  ApprovalPost,
  type ApprovalStatus,
} from "@/components/ui/ai-chat/action-approval"
import { formatDay } from "@/components/ui/ai-chat/chat-format"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"

export default function ActionApprovalExpired() {
  const [status, setStatus] = useState<ApprovalStatus>("expired")
  const [record, setRecord] = useState("")

  return (
    <div className="w-full max-w-xl">
      <ActionApproval
        status={status}
        summary="Publicar no TikTok @lumicosmeticos"
        title="Publicar no TikTok @lumicosmeticos às 12:00"
        audience="O horário passou sem resposta, e nada foi publicado"
        approveLabel="Publicar vídeo"
        denyLabel="Não publicar"
        schedulePicker={{
          now: "2026-12-10T14:32:00-03:00",
          suggestions: [
            {
              date: "2026-12-10",
              time: "20:00",
              reason: "o pico do TikTok hoje",
              activity: 0.88,
            },
            {
              date: "2026-12-11",
              time: "07:30",
              reason: "antes do trabalho",
              activity: 0.52,
            },
          ],
        }}
        onSchedule={(slot) => {
          if (!slot) return
          setRecord(
            `publicar no TikTok em ${formatDay(slot.date)}, ${slot.time}`,
          )
          setStatus("approved")
        }}
        onDismiss={() => {
          setRecord("publicar no TikTok às 12:00")
          setStatus("declined")
        }}
        resolution={
          <ApprovalRecord
            status={status === "approved" ? "approved" : "stopped"}
            action={record}
            reason={status === "approved" ? undefined : "pedido expirou"}
          />
        }
      >
        <ApprovalPost
          images={[
            {
              src: "/scenery/pink-terraces.jpg",
              alt: "Terraços rosados de calcário com água azul",
            },
          ]}
          icon={IconBrandTiktok}
          meta="@lumicosmeticos · Vídeo de 28 s"
          caption="3 jeitos de usar o sérum do Kit Natal na rotina da noite. Qual é o seu? #KitNatalLumi"
        />
      </ActionApproval>
    </div>
  )
}
