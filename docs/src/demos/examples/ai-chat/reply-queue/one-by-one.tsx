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
    intent: "pedido de tutorial",
    comment:
      "Faz um vídeo mostrando a ordem certa de passar os produtos do kit?",
    reply:
      "Oba, Duda! Anotamos o pedido: o tutorial do Kit Natal sai na sexta.",
    actions: allowed,
  },
  {
    id: "carla",
    platform: tiktok,
    author: "@carla.m",
    postedAt: "2026-12-15T17:48:00-03:00",
    intent: "dúvida de preço",
    comment: "Qual o valor do kit com o sérum?",
    reply: "Oi, Carla! O Kit Natal com o sérum sai por R$ 189,90.",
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
      agentHue="saturno"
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
