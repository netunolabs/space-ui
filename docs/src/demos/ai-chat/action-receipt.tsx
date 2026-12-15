import { useState } from "react"

import { ActionReceipt } from "@/components/ui/ai-chat/action-receipt"
import { formatTime } from "@/components/ui/ai-chat/chat-format"

const UNDO_WINDOW_MS = 9 * 60_000

const changes = [
  { label: "Campanha", value: "Natal 2026" },
  { label: "Antes", value: "R$ 1.200/dia" },
  { label: "Depois", value: "R$ 1.600/dia, a partir de hoje" },
  { label: "Aprovado", value: "por você, no pedido de orçamento" },
  { label: "ID no Meta Ads", value: "23851 0947 2210 0384", mono: true },
]

export default function ActionReceiptDemo() {
  const [changedAt] = useState(() => new Date())
  const [undoneAt, setUndoneAt] = useState<Date>()

  if (undoneAt)
    return (
      <ActionReceipt
        className="w-full max-w-xl"
        status="undone"
        undoneAt={undoneAt}
      >
        Verba voltou para R$ 1.200/dia
      </ActionReceipt>
    )

  return (
    <ActionReceipt
      className="w-full max-w-xl"
      undoUntil={changedAt.getTime() + UNDO_WINDOW_MS}
      onUndo={() => setUndoneAt(new Date())}
      details={changes}
    >
      {`Verba subiu para R$ 1.600/dia às ${formatTime(changedAt)}`}
    </ActionReceipt>
  )
}
