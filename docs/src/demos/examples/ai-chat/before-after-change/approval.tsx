import { useEffect, useState } from "react"

import {
  ChangeDiff,
  type ChangeDiffStatus,
} from "@/components/ui/ai-chat/change-diff"
import { Button } from "@/components/ui/button"

const widen = {
  running: "Ampliando o público do",
  done: "Ampliou o público do",
  failed: "Ampliar o público do",
}

const APPLY_SECONDS = 2

export default function ChangeDiffApproval() {
  const [status, setStatus] = useState<ChangeDiffStatus>("waiting")
  const waiting = status === "waiting"

  useEffect(() => {
    if (status !== "running") return
    const applied = window.setTimeout(
      () => setStatus("done"),
      APPLY_SECONDS * 1000,
    )
    return () => window.clearTimeout(applied)
  }, [status])

  return (
    <div className="grid w-full max-w-xl justify-items-start gap-3">
      <ChangeDiff
        className="w-full"
        kind="audience"
        verb={
          waiting ? "Aguardando aprovação para ampliar o público do" : widen
        }
        object="anúncio Kit Natal em vídeo"
        status={status}
        duration={status === "done" ? APPLY_SECONDS : undefined}
        defaultOpen
        text={{
          before: ["Mulheres, ", { removed: "25 a 44" }, " anos, São Paulo"],
          after: [
            "Mulheres, ",
            { added: "25 a 54" },
            " anos, São Paulo ",
            { added: "e Rio de Janeiro" },
          ],
        }}
      />
      <div className="flex gap-2">
        <Button
          size="xs"
          disabled={!waiting}
          focusableWhenDisabled
          onClick={() => setStatus("running")}
        >
          Aprovar
        </Button>
        <Button
          size="xs"
          variant="outline"
          disabled={!waiting}
          focusableWhenDisabled
          onClick={() => setStatus("refused")}
        >
          Recusar
        </Button>
        <Button
          size="xs"
          variant="ghost"
          disabled={waiting || status === "running"}
          focusableWhenDisabled
          onClick={() => setStatus("waiting")}
        >
          Propor de novo
        </Button>
      </div>
    </div>
  )
}
