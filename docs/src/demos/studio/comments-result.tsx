import { IconBrandInstagram } from "@tabler/icons-react"
import { useState } from "react"

import {
  PendingRequests,
  type ReplyItem,
  type ReplyStatus,
} from "@/components/ui/ai-chat/pending-requests"

const NOW = "2026-12-14T10:00:00-03:00"

const platform = { name: "Instagram", icon: IconBrandInstagram }

const firstItems: ReplyItem[] = [
  {
    id: "lia",
    platform,
    author: "@lia.moraes",
    postedAt: "2026-12-14T09:48:00-03:00",
    intent: "price question",
    comment: "How much for two on New Year's Eve?",
    reply:
      "Hi, Lia! The 3-night package with dinner is $2,890 per couple. The booking link is in our bio.",
  },
  {
    id: "caio",
    platform,
    author: "@caio.ramos",
    postedAt: "2026-12-14T09:31:00-03:00",
    intent: "question",
    comment: "Can I bring my dog?",
    reply:
      "You can, Caio! We welcome dogs up to 15 kg, and they even get a little bed on the deck.",
  },
  {
    id: "nina",
    platform,
    author: "@nina.teles",
    postedAt: "2026-12-14T09:05:00-03:00",
    intent: "compliment",
    comment: "Best sunset on the island!",
    reply: "Thank you, Nina! It'll be waiting for you again in the summer.",
  },
]

const answers: Record<string, ReplyStatus> = {
  send: "queued",
  skip: "skipped",
  hide: "hidden",
  undo: "suggested",
}

export function CommentsResult() {
  const [items, setItems] = useState(firstItems)
  const mark = (status: ReplyStatus, when: (item: ReplyItem) => boolean) =>
    setItems((all) =>
      all.map((item) => (when(item) ? { ...item, status } : item)),
    )

  const sendQueued = async () => {
    await new Promise((resolve) => setTimeout(resolve, 900))
    mark("sent", (item) => item.status === "queued")
  }
  return (
    <PendingRequests
      title="3 new comments"
      items={items}
      now={NOW}
      agentHue="aurora"
      onAction={(action, { id }) => {
        const status = answers[action]
        if (status) mark(status, (item) => item.id === id)
      }}
      onReplyChange={(id, reply) =>
        setItems((all) =>
          all.map((item) => (item.id === id ? { ...item, reply } : item)),
        )
      }
      onApproveAll={(checked) =>
        mark(checked ? "queued" : "suggested", ({ status = "suggested" }) =>
          ["suggested", "queued"].includes(status),
        )
      }
      onSendApproved={sendQueued}
      className="my-3"
    />
  )
}
