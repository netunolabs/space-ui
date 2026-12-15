"use client"

import { IconInfoCircle } from "@tabler/icons-react"
import type * as React from "react"

import { useControllableState } from "./chat-hooks"
import type { RequestBannerProps } from "./request-banner"
import {
  RequestActions,
  RequestButton,
  RequestCard,
  type RequestConfirmation,
  RequestFrame,
  RequestNote,
  RequestTitle,
  useConfirmedAction,
} from "./request-frame"

type PlanStatus = "pending" | "resolving" | "adjusting" | "approved" | "error"

type PlanReviewProps = Pick<
  RequestBannerProps,
  "open" | "defaultOpen" | "onOpenChange" | "className" | "announce"
> & {
  /** O assunto da faixa recolhida: "Campanha Natal 2026, 3 conjuntos". */
  summary: string
  /** O motivo do agente; por padrão, "Posso seguir com este plano?". */
  title?: React.ReactNode
  /** O plano em markdown (ChatProse). Rola dentro do cartão. */
  children: React.ReactNode
  /** O nome da área do plano para o leitor de tela. */
  planLabel?: string
  /** O que o plano mexe: "Vai criar 3 conjuntos de anúncios e usar até R$ 1.200/dia". */
  impact?: React.ReactNode
  status?: PlanStatus
  approveLabel?: string
  adjustLabel?: string
  onApprove?: () => void
  /** O app leva o foco ao composer com "Mude no plano: "; a faixa recolhe e, sem isso, o foco vai à seta. */
  onAdjust?: () => void
  onRetry?: () => void
  error?: React.ReactNode
  confirmation?: RequestConfirmation
  /** O que fica na conversa com o plano aprovado: o registro e o trabalho que começa. */
  resolution?: React.ReactNode
  announcement?: string
}

function PlanActions(
  props: PlanReviewProps & { failed: boolean; onAdjust: () => void },
) {
  const resolving = props.status === "resolving"
  const [approve, dialog] = useConfirmedAction(props.confirmation, () =>
    props.onApprove?.(),
  )
  return (
    <RequestActions
      start={
        <RequestButton
          look="ghost"
          disabled={resolving}
          onClick={props.onAdjust}
        >
          {props.adjustLabel ?? "Ajustar o plano"}
        </RequestButton>
      }
    >
      <RequestButton
        look="primary"
        disabled={resolving}
        busy={resolving}
        onClick={props.failed ? (props.onRetry ?? approve) : approve}
      >
        {props.failed
          ? "Tentar de novo"
          : (props.approveLabel ?? "Aprovar plano")}
      </RequestButton>
      {dialog}
    </RequestActions>
  )
}

/* Pede o sim para um plano antes de o agente executar. Ajustar não responde: devolve a vez ao composer. */
function PlanReview(props: PlanReviewProps) {
  const { status = "pending", planLabel = "Plano" } = props
  const [open, setOpen] = useControllableState({
    value: props.open,
    defaultValue: props.defaultOpen ?? status !== "adjusting",
    onChange: props.onOpenChange,
  })
  const failed = status === "error" || Boolean(props.error)
  const adjust = () => {
    setOpen(false)
    props.onAdjust?.()
  }
  return (
    <RequestFrame
      slot="plan-review"
      status={status}
      resolved={status === "approved"}
      resolution={props.resolution}
      announcement={props.announcement}
      label="Plano para aprovar"
      summary={status === "adjusting" ? "esperando seu ajuste" : props.summary}
      error={
        props.error ||
        (status === "error"
          ? "Não deu para enviar a resposta ao plano."
          : undefined)
      }
      busy={status === "resolving"}
      open={open}
      onOpenChange={setOpen}
      announce={props.announce}
      className={props.className}
    >
      <RequestTitle>
        {props.title ?? "Posso seguir com este plano?"}
      </RequestTitle>
      <RequestCard>
        <section
          // biome-ignore lint/a11y/noNoninteractiveTabindex: o plano rola, e a área precisa do foco para rolar pelo teclado
          tabIndex={0}
          aria-label={planLabel}
          data-slot="plan-review-plan"
          className="max-h-72 overflow-auto overscroll-contain px-3 py-2.5 outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ring [&_ol>li::marker]:text-faint-foreground [&_ol>li::marker]:tabular-nums"
        >
          {props.children}
        </section>
        {props.impact && (
          <RequestNote
            icon={IconInfoCircle}
            className="border-t border-border-subtle px-3 py-2 text-xs leading-4"
          >
            {props.impact}
          </RequestNote>
        )}
      </RequestCard>
      <PlanActions {...props} failed={failed} onAdjust={adjust} />
    </RequestFrame>
  )
}

export type { PlanReviewProps, PlanStatus }
export { PlanReview }
