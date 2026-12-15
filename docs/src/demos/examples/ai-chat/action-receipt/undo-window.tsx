import { useState } from "react"

import { ActionReceipt } from "@/components/ui/ai-chat/action-receipt"
import { Button } from "@/components/ui/button"

const MINUTE = 60_000
const pausedAt = new Date("2026-12-14T11:20:00-03:00").getTime()

export default function ActionReceiptUndoWindow() {
  const [now, setNow] = useState(pausedAt)
  const [undoneAt, setUndoneAt] = useState<number>()

  const reset = () => {
    setNow(pausedAt)
    setUndoneAt(undefined)
  }

  return (
    <div className="grid w-full max-w-xl gap-3">
      {undoneAt === undefined ? (
        <ActionReceipt
          now={now}
          undoUntil={pausedAt + 3 * MINUTE}
          onUndo={() => setUndoneAt(now)}
          meta="Aprovado por você"
        >
          Pausou o conjunto Público amplo às 11:20
        </ActionReceipt>
      ) : (
        <ActionReceipt status="undone" undoneAt={undoneAt}>
          Conjunto Público amplo voltou a rodar
        </ActionReceipt>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          size="compact"
          variant="outline"
          onClick={() => setNow((time) => time + MINUTE)}
        >
          Passar 1 minuto
        </Button>
        <Button size="compact" variant="outline" onClick={reset}>
          Voltar para 11:20
        </Button>
      </div>
    </div>
  )
}
