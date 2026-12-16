import { useEffect, useState } from "react"

import {
  ChangeDiff,
  type ChangeDiffStatus,
} from "@/components/ui/ai-chat/change-diff"
import { Button } from "@/components/ui/button"

const widen = {
  running: "Widening the audience of the",
  done: "Widened the audience of the",
  failed: "Widen the audience of the",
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
          waiting ? "Waiting for approval to widen the audience of the" : widen
        }
        object="Holiday Kit video ad"
        status={status}
        duration={status === "done" ? APPLY_SECONDS : undefined}
        defaultOpen
        text={{
          before: ["Women, ", { removed: "25 to 44" }, " years old, São Paulo"],
          after: [
            "Women, ",
            { added: "25 to 54" },
            " years old, São Paulo ",
            { added: "and Rio de Janeiro" },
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
          Approve
        </Button>
        <Button
          size="xs"
          variant="outline"
          disabled={!waiting}
          focusableWhenDisabled
          onClick={() => setStatus("refused")}
        >
          Decline
        </Button>
        <Button
          size="xs"
          variant="ghost"
          disabled={waiting || status === "running"}
          focusableWhenDisabled
          onClick={() => setStatus("waiting")}
        >
          Propose again
        </Button>
      </div>
    </div>
  )
}
