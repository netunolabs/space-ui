import { IconBrandInstagram } from "@tabler/icons-react"
import { useEffect, useRef, useState } from "react"

import {
  PendingRequests,
  type QueueFilter,
  type ReplyAction,
  type ReplyItem,
  type ReplyStatus,
} from "@/components/ui/ai-chat/pending-requests"

const now = "2026-12-12T15:00:00-03:00"

const instagram = {
  name: "Instagram",
  icon: IconBrandInstagram,
  directLabel: "Send a DM",
}

const comments: ReplyItem[] = [
  {
    id: "mari",
    platform: instagram,
    author: "@mari.souza",
    postedAt: "2026-12-12T14:48:00-03:00",
    intent: "complaint",
    intentTone: "negative",
    comment: "My kit arrived without the serum.",
    reply:
      "Hi, Mari! We're so sorry. We've messaged you in DMs to send the serum today.",
  },
  {
    id: "carol",
    platform: instagram,
    author: "@carol.lima",
    postedAt: "2026-12-12T14:40:00-03:00",
    intent: "price question",
    comment: "How much is the kit? Does it come with the pouch?",
    reply:
      "Hi, Carol! The Holiday Kit is $189.90 and already comes with the pouch. The link is in the bio.",
  },
  {
    id: "bia",
    platform: instagram,
    author: "@bia.ferraz",
    postedAt: "2026-12-12T14:26:00-03:00",
    intent: "product reaction",
    intentTone: "negative",
    comment: "I had an allergic reaction to the serum, my face turned all red.",
  },
  {
    id: "john",
    platform: instagram,
    author: "@john.peter",
    postedAt: "2026-12-12T14:00:00-03:00",
    intent: "question",
    comment: "Do you test on animals?",
    status: "queued",
    reply:
      "Hi, John! We don't test on animals, and all Lumi products are vegan.",
  },
]

const filters: QueueFilter[] = [
  { value: "all", label: "All" },
  {
    value: "negative",
    label: "Negative",
    match: (item) => item.intentTone === "negative",
  },
  {
    value: "questions",
    label: "Questions",
    match: (item) => item.intent.startsWith("question"),
  },
  {
    value: "open",
    label: "No answer",
    match: (item) => !item.status || item.status === "suggested",
  },
]

const nextStatus: Partial<Record<ReplyAction, ReplyStatus>> = {
  send: "queued",
  skip: "skipped",
  hide: "hidden",
  forward: "forwarded",
  undo: "suggested",
}

const approvable = (item: ReplyItem) =>
  item.reply !== undefined &&
  (!item.status || item.status === "suggested" || item.status === "queued")

export default function ReplyQueueDemo() {
  const [items, setItems] = useState(comments)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const update = (id: string, patch: Partial<ReplyItem>) =>
    setItems((list) =>
      list.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    )

  const act = (action: ReplyAction, item: ReplyItem) => {
    const status = nextStatus[action]
    if (!status) return
    const note =
      action === "forward" ? "Julia from customer care was notified" : undefined
    update(item.id, { status, note })
  }

  const approveAll = (checked: boolean) =>
    setItems((list) =>
      list.map((item) =>
        approvable(item)
          ? { ...item, status: checked ? "queued" : "suggested" }
          : item,
      ),
    )

  const sendApproved = () =>
    new Promise<void>((resolve) => {
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => {
        setItems((list) =>
          list.map((item) =>
            item.status === "queued"
              ? { ...item, status: "sent", sentAt: now }
              : item,
          ),
        )
        resolve()
      }, 900)
    })

  return (
    <PendingRequests
      title="4 new comments"
      summary="2 need attention"
      items={items}
      filters={filters}
      now={now}
      sensitiveHint="Community manager doesn't suggest replies about health, threats or personal data."
      onAction={act}
      onReplyChange={(id, reply) => update(id, { reply })}
      onApproveAll={approveAll}
      onSendApproved={sendApproved}
      className="w-full max-w-2xl"
    />
  )
}
