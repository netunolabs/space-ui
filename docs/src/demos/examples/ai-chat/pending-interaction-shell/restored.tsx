import { useRef, useState } from "react"

import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import { RequestBanner } from "@/components/ui/ai-chat/request-banner"
import {
  RequestActions,
  RequestButton,
  RequestDescription,
  RequestResolution,
  RequestTitle,
} from "@/components/ui/ai-chat/request-frame"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"

export default function RequestBannerRestored() {
  const [open, setOpen] = useState(false)
  const [reserveOk, setReserveOk] = useState<boolean>()
  const answeredHere = useRef(false)

  const answer = (yes: boolean) => {
    answeredHere.current = true
    setReserveOk(yes)
  }

  return reserveOk === undefined ? (
    <RequestBanner
      label="Controle de verba"
      summary="Posso usar a reserva de dezembro?"
      meta="há 3 h"
      leading={<AgentAvatar hue="saturno" size={16} />}
      announce={false}
      open={open}
      onOpenChange={setOpen}
      className="w-full max-w-xl"
    >
      <RequestTitle>Posso usar a reserva de dezembro (R$ 2.000)?</RequestTitle>
      <RequestDescription>
        O Remarketing de carrinho gasta a verba do dia antes das 18h, quando
        mais gente compra.
      </RequestDescription>
      <RequestActions
        start={
          <RequestButton look="ghost" onClick={() => setOpen(false)}>
            Depois
          </RequestButton>
        }
      >
        <RequestButton onClick={() => answer(false)}>Não usar</RequestButton>
        <RequestButton look="primary" onClick={() => answer(true)}>
          Usar a reserva
        </RequestButton>
      </RequestActions>
    </RequestBanner>
  ) : (
    <RequestResolution focusFrom={answeredHere} className="w-full max-w-xl">
      <ApprovalRecord
        status={reserveOk ? "approved" : "rejected"}
        action="usar a reserva de dezembro"
      />
    </RequestResolution>
  )
}
