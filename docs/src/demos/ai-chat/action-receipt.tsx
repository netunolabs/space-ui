import { useState } from "react"

import { ActionReceipt } from "@/components/ui/ai-chat/action-receipt"
import { formatTime } from "@/components/ui/ai-chat/chat-format"

const UNDO_WINDOW_MS = 9 * 60_000

const changes = [
  { label: "Campaign", value: "Holiday 2026" },
  { label: "Before", value: "$1,200/day" },
  { label: "After", value: "$1,600/day, starting today" },
  { label: "Approved", value: "by you, in the budget request" },
  { label: "ID in Meta Ads", value: "23851 0947 2210 0384", mono: true },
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
        Budget went back to $1,200/day
      </ActionReceipt>
    )

  return (
    <ActionReceipt
      className="w-full max-w-xl"
      undoUntil={changedAt.getTime() + UNDO_WINDOW_MS}
      onUndo={() => setUndoneAt(new Date())}
      details={changes}
    >
      {`Budget went up to $1,600/day at ${formatTime(changedAt)}`}
    </ActionReceipt>
  )
}
