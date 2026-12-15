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
    intent: "dúvida de preço",
    comment: "Quanto fica para dois na virada?",
    reply:
      "Oi, Lia! O pacote de 3 noites com a ceia sai por R$ 2.890 o casal. O link da reserva está na bio.",
  },
  {
    id: "caio",
    platform,
    author: "@caio.ramos",
    postedAt: "2026-12-14T09:31:00-03:00",
    intent: "dúvida",
    comment: "Pode levar cachorro?",
    reply:
      "Pode, Caio! Recebemos cães de até 15 kg, e eles têm até caminha no deque.",
  },
  {
    id: "nina",
    platform,
    author: "@nina.teles",
    postedAt: "2026-12-14T09:05:00-03:00",
    intent: "elogio",
    comment: "Melhor pôr do sol da ilha!",
    reply: "Obrigado, Nina! Ele te espera de novo no verão.",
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
      title="3 comentários novos"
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
