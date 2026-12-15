import { useEffect, useRef, useState } from "react"

import {
  ActionApproval,
  ApprovalFacts,
  type ApprovalStatus,
} from "@/components/ui/ai-chat/action-approval"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"

export default function ActionApprovalConfirmAndRetry() {
  const [status, setStatus] = useState<ApprovalStatus>("pending")
  const [error, setError] = useState<string>()
  const attempts = useRef(0)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const apply = () => {
    setStatus("resolving")
    setError(undefined)
    attempts.current += 1
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      if (attempts.current === 1) {
        setError("O Meta Ads não respondeu a tempo. Nada mudou na campanha.")
        setStatus("error")
      } else setStatus("approved")
    }, 900)
  }

  return (
    <div className="w-full max-w-xl">
      <ActionApproval
        status={status}
        choice="approve"
        summary="Orçamento da Natal 2026 para R$ 1.600/dia"
        title="Aumentar o orçamento da campanha Natal 2026 para R$ 1.600/dia"
        audience="Até 24/12, o gasto total sobe R$ 5.600"
        approveLabel="Aumentar orçamento"
        denyLabel="Manter R$ 1.200"
        confirmation={{
          title: "Aumentar para R$ 1.600 por dia?",
          description:
            "A campanha Natal 2026 passa a gastar R$ 400 a mais por dia no Meta Ads, até 24/12.",
          confirmLabel: "Aumentar",
        }}
        error={error}
        onApprove={apply}
        onRetry={apply}
        onDeny={() => setStatus("declined")}
        announcement={
          status === "approved"
            ? "Aprovado. O orçamento da campanha Natal 2026 agora é R$ 1.600 por dia."
            : undefined
        }
        resolution={
          <ApprovalRecord
            status={status === "approved" ? "approved" : "rejected"}
            action="aumentar o orçamento da campanha Natal 2026"
          />
        }
      >
        <ApprovalFacts
          items={[
            { label: "Hoje", value: "R$ 1.200 por dia" },
            { label: "Depois", value: "R$ 1.600 por dia" },
            { label: "Limite mensal", value: "vai a 91% usado" },
          ]}
        />
      </ActionApproval>
    </div>
  )
}
