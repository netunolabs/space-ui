import { IconBrandTiktok } from "@tabler/icons-react"
import { useState } from "react"

import {
  PendingRequests,
  type ReplyCommand,
  type ReplyItem,
  type ReplyStatus,
} from "@/components/ui/ai-chat/pending-requests"

const now = "2026-12-15T18:20:00-03:00"

const tiktok = { name: "TikTok", icon: IconBrandTiktok }

const allowed: ReplyCommand[] = ["send", "edit", "skip"]

const comments: ReplyItem[] = [
  {
    id: "duda",
    platform: tiktok,
    author: "@duda.reis",
    postedAt: "2026-12-15T18:05:00-03:00",
    intent: "tutorial request",
    comment:
      "Could you make a video showing the right order to apply the products in the kit?",
    reply:
      "Yay, Duda! We've noted your request: the Holiday Kit tutorial comes out on Friday.",
    actions: allowed,
  },
  {
    id: "carla",
    platform: tiktok,
    author: "@carla.m",
    postedAt: "2026-12-15T17:48:00-03:00",
    intent: "price question",
    comment: "How much is the kit with the serum?",
    reply: "Hi, Carla! The Holiday Kit with the serum is $189.90.",
    actions: allowed,
  },
]

const after: Partial<Record<ReplyCommand, ReplyStatus>> = {
  send: "sent",
  skip: "skipped",
  undo: "suggested",
}

export default function ReplyQueueOneByOne() {
  const [items, setItems] = useState(comments)

  const change = (id: string, values: Partial<ReplyItem>) =>
    setItems((list) =>
      list.map((item) => (item.id === id ? { ...item, ...values } : item)),
    )

  return (
    <PendingRequests
      items={items}
      now={now}
      agentHue="saturn"
      onAction={(action, item) => {
        const status = after[action]
        if (!status) return
        change(
          item.id,
          status === "sent" ? { status, sentAt: now } : { status },
        )
      }}
      onReplyChange={(id, reply) => change(id, { reply })}
      className="w-full max-w-2xl"
    />
  )
}
