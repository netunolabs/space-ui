import { useEffect, useRef, useState } from "react"

import { ChatProse } from "@/components/ui/ai-chat/chat-prose"
import {
  PlanReview,
  type PlanStatus,
} from "@/components/ui/ai-chat/plan-review"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"

export default function PlanReviewSendError() {
  const [status, setStatus] = useState<PlanStatus>("pending")
  const failedOnce = useRef(false)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const send = () => {
    setStatus("resolving")
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setStatus(failedOnce.current ? "approved" : "error")
      failedOnce.current = true
    }, 800)
  }

  return (
    <div className="w-full max-w-xl">
      <PlanReview
        status={status}
        summary="Respostas automáticas no direct"
        title="Posso responder sozinho as dúvidas de entrega no direct?"
        planLabel="Regras das respostas"
        onApprove={send}
        onRetry={send}
        onAdjust={() => setStatus("adjusting")}
        announcement={
          status === "approved"
            ? "Plano aprovado. As respostas automáticas começam agora."
            : undefined
        }
        resolution={
          <ApprovalRecord
            status="approved"
            action="responder sozinho as dúvidas de entrega"
          />
        }
      >
        <ChatProse>
          <ul>
            <li>Respondo só perguntas de prazo, frete e rastreio.</li>
            <li>
              Uso o código de rastreio do pedido, quando a pessoa manda o
              número.
            </li>
            <li>
              Troca, defeito e reclamação vão para o atendimento, sem resposta
              minha.
            </li>
          </ul>
        </ChatProse>
      </PlanReview>
    </div>
  )
}
