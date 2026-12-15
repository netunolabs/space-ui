import { useEffect, useRef, useState } from "react"

import { ActionReceipt } from "@/components/ui/ai-chat/action-receipt"
import {
  type BudgetLine,
  BudgetProposal,
  type BudgetStatus,
} from "@/components/ui/ai-chat/budget-proposal"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"

const proposal: BudgetLine[] = [
  { id: "busca", name: "Busca por presentes", current: 400, proposed: 650 },
  { id: "display", name: "Display de marca", current: 450, proposed: 200 },
  { id: "shopping", name: "Shopping", current: 500, proposed: 500 },
]

const firstTry: BudgetLine[] = [
  { ...proposal[0], result: "applied" },
  {
    ...proposal[1],
    result: "failed",
    reason: "O Google Ads recusou: a campanha está pausada para revisão.",
  },
  proposal[2],
]

const announcements: Partial<Record<BudgetStatus, string>> = {
  applied: "Orçamento alterado no Google Ads.",
  declined: "Nada mudou no Google Ads.",
}

export default function BudgetProposalPartial() {
  const [status, setStatus] = useState<BudgetStatus>("proposed")
  const [lines, setLines] = useState(proposal)
  const [undoneAt, setUndoneAt] = useState<Date>()
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const apply = (next: BudgetStatus) => {
    setStatus("applying")
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      if (next === "partial") setLines(firstTry)
      setStatus(next)
    }, 900)
  }

  return (
    <div className="w-full max-w-2xl">
      <BudgetProposal
        status={status}
        summary="Mover R$ 250/dia para a Busca por presentes"
        title="Mover R$ 250/dia do Display de marca para a Busca por presentes"
        reason="A busca converte 4 vezes mais nesta semana. Dados do Google Ads de hoje, 9:10."
        lines={lines}
        error="O corte no Display de marca não entrou; o aumento na Busca, sim."
        onApprove={() => apply("partial")}
        onRetry={() => apply("applied")}
        onUndo={() => {
          setUndoneAt(new Date())
          setStatus("declined")
        }}
        onDecline={() => setStatus("declined")}
        announcement={
          undoneAt
            ? "Desfeito. A Busca por presentes voltou a R$ 400/dia."
            : announcements[status]
        }
        resolution={
          status === "applied" || undoneAt ? (
            <ActionReceipt
              status={undoneAt ? "undone" : "done"}
              undoneAt={undoneAt}
              meta={undoneAt ? undefined : "Aprovado por você"}
            >
              {undoneAt
                ? "Busca por presentes de volta a R$ 400/dia"
                : "Orçamento alterado no Google Ads"}
            </ActionReceipt>
          ) : (
            <ApprovalRecord
              status="rejected"
              action="mover R$ 250/dia para a Busca por presentes"
            />
          )
        }
      />
    </div>
  )
}
