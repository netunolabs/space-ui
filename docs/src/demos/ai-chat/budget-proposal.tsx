import { IconTrendingDown } from "@tabler/icons-react"
import { useEffect, useRef, useState } from "react"

import { ActionReceipt } from "@/components/ui/ai-chat/action-receipt"
import {
  type BudgetLine,
  BudgetProposal,
  type BudgetStatus,
  type BudgetValues,
} from "@/components/ui/ai-chat/budget-proposal"
import { formatCurrency } from "@/components/ui/ai-chat/chat-format"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"

const lines: BudgetLine[] = [
  {
    id: "remarketing",
    name: "Remarketing de carrinho",
    current: 300,
    proposed: 700,
  },
  { id: "alcance", name: "Alcance amplo", current: 600, proposed: 200 },
  { id: "recompra", name: "Público de recompra", current: 300, proposed: 300 },
]

const brl = (value: number) => formatCurrency(value, { cents: false })

const changesOf = (values: BudgetValues) =>
  lines
    .filter((line) => values[line.id] !== line.current)
    .map((line) => ({
      label: line.name,
      value: `${brl(line.current)} → ${brl(values[line.id])}`,
    }))

const announcements: Partial<Record<BudgetStatus, string>> = {
  applied: "Orçamento alterado no Meta Ads. Dá para desfazer por 10 minutos.",
  declined: "Proposta recusada. Nada mudou no Meta Ads.",
}

export default function BudgetProposalDemo() {
  const [status, setStatus] = useState<BudgetStatus>("proposed")
  const [applied, setApplied] = useState<{ at: Date; values: BudgetValues }>()
  const [undoneAt, setUndoneAt] = useState<Date>()
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const approve = (values: BudgetValues) => {
    setStatus("applying")
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setApplied({ at: new Date(), values })
      setStatus("applied")
    }, 900)
  }

  return (
    <div className="w-full max-w-2xl">
      <BudgetProposal
        status={status}
        summary="Mover R$ 400/dia para o Remarketing de carrinho"
        title="Mover R$ 400/dia do Alcance amplo para o Remarketing de carrinho"
        reason="Nos últimos 7 dias, o remarketing teve CPA de R$ 18,40, contra R$ 52,10 no alcance amplo. Dados do Meta Ads de hoje, 14:20."
        lines={lines}
        effect={{
          label: "Efeito esperado: CPA médio −8% (estimativa)",
          icon: IconTrendingDown,
        }}
        limit={{ monthly: 40000, usedPercent: 78 }}
        announcement={announcements[status]}
        onApprove={approve}
        onDecline={() => setStatus("declined")}
        resolution={
          applied ? (
            <ActionReceipt
              status={undoneAt ? "undone" : "done"}
              meta={undoneAt ? undefined : "Aprovado por você"}
              undoUntil={applied.at.getTime() + 10 * 60_000}
              onUndo={() => setUndoneAt(new Date())}
              undoneAt={undoneAt}
              details={changesOf(applied.values)}
            >
              Orçamento alterado no Meta Ads
            </ActionReceipt>
          ) : (
            <ApprovalRecord
              status="rejected"
              action="mover R$ 400/dia para o Remarketing de carrinho"
            />
          )
        }
      />
    </div>
  )
}
