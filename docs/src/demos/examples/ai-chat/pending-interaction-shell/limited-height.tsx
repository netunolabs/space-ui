import { useRef, useState } from "react"

import { RequestBanner } from "@/components/ui/ai-chat/request-banner"
import {
  RequestActions,
  RequestButton,
  RequestCard,
  RequestDescription,
  RequestResolution,
  RequestTitle,
} from "@/components/ui/ai-chat/request-frame"
import {
  ApprovalRecord,
  type ApprovalRecordStatus,
} from "@/components/ui/ai-chat/request-record"

const messages = [
  {
    from: "@bia.martins",
    text: "Meu pedido 4821 ainda não saiu?",
    reply: "Oi, Bia! Saiu hoje cedo, o código de rastreio vai por e-mail.",
  },
  {
    from: "@lucas_f",
    text: "Dá para trocar o hidratante do kit por outro?",
    reply: "Oi, Lucas! Dá sim: responda com o nome do outro hidratante.",
  },
  {
    from: "@renata.alves",
    text: "Vocês entregam em Manaus antes do Natal?",
    reply: "Oi, Renata! Entregamos: pedidos até 15/12 chegam antes do dia 24.",
  },
  {
    from: "@gui.s",
    text: "O sérum serve para pele oleosa?",
    reply: "Oi, Gui! Serve: ele é oil free e não obstrui os poros.",
  },
  {
    from: "@paulaterra",
    text: "Tem cupom para primeira compra?",
    reply: "Oi, Paula! Use BEMVINDA10 para 10% na primeira compra.",
  },
  {
    from: "@marcos.v",
    text: "Posso pagar no boleto?",
    reply: "Oi, Marcos! Pode: o boleto aparece na última etapa do carrinho.",
  },
]

export default function RequestBannerLimitedHeight() {
  const [status, setStatus] = useState<ApprovalRecordStatus>()
  const handoff = useRef(false)

  const decide = (next: ApprovalRecordStatus) => {
    handoff.current = true
    setStatus(next)
  }

  if (status)
    return (
      <RequestResolution focusFrom={handoff} className="w-full max-w-xl">
        <ApprovalRecord status={status} action="responder 6 mensagens" />
      </RequestResolution>
    )

  return (
    <div className="w-full max-w-xl [--request-banner-max-height:260px]">
      <RequestBanner
        label="Aprovação necessária"
        summary="Responder 6 mensagens no direct"
      >
        <RequestTitle>
          Responder 6 mensagens no direct do Instagram
        </RequestTitle>
        <RequestDescription>
          Só quem escreveu vê cada resposta
        </RequestDescription>
        <RequestCard>
          <ul className="divide-y divide-border-subtle text-[13px] leading-[18px]">
            {messages.map((message) => (
              <li key={message.from} className="grid gap-1 px-3 py-2.5">
                <p className="text-muted-foreground">
                  {message.from}: {message.text}
                </p>
                <p className="text-foreground">{message.reply}</p>
              </li>
            ))}
          </ul>
        </RequestCard>
        <RequestActions
          start={
            <RequestButton look="ghost" onClick={() => decide("rejected")}>
              Não responder
            </RequestButton>
          }
        >
          <RequestButton look="primary" onClick={() => decide("approved")}>
            Responder 6 mensagens
          </RequestButton>
        </RequestActions>
      </RequestBanner>
    </div>
  )
}
