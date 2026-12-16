import { useState } from "react"

import { ActionReceipt } from "@/components/ui/ai-chat/action-receipt"
import { formatTime } from "@/components/ui/ai-chat/chat-format"

const reply = [
  { label: "Comment", value: "@carol.mendes: Will it arrive before the 24th?" },
  {
    label: "Reply",
    value: "It will! Orders placed by Dec 20 have guaranteed delivery.",
  },
  { label: "Published", value: "Thu, Dec 10, 15:42" },
  { label: "ID on Instagram", value: "18039 5521 7764 0193", mono: true },
]

const replyLink = {
  href: "https://www.instagram.com/p/holiday-kit-2026/",
  label: "View reply",
}

export default function ActionReceiptIrreversible() {
  const [deletedAt, setDeletedAt] = useState<Date>()
  const remove = {
    label: "Delete reply",
    onClick: () => setDeletedAt(new Date()),
  }

  return (
    <div className="grid w-full max-w-xl gap-1">
      <ActionReceipt
        link={deletedAt ? undefined : replyLink}
        meta="Approved by you"
        details={reply}
        action={deletedAt ? undefined : remove}
      >
        Replied to @carol.mendes at 15:42
      </ActionReceipt>
      {deletedAt && (
        <ActionReceipt announce>
          {`Deleted the reply to @carol.mendes at ${formatTime(deletedAt)}`}
        </ActionReceipt>
      )}
    </div>
  )
}
