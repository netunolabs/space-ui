import { IconBrandFacebook } from "@tabler/icons-react"
import { useState } from "react"

import {
  PendingRequests,
  type ReplyAction,
  type ReplyItem,
} from "@/components/ui/ai-chat/pending-requests"

const facebook = {
  name: "Facebook",
  icon: IconBrandFacebook,
  directLabel: "Mandar no Messenger",
}

const approved: ReplyItem[] = [
  {
    id: "luiza",
    platform: facebook,
    author: "Luiza Prado",
    postedAt: "2026-12-15T09:40:00-03:00",
    intent: "elogio",
    comment: "Amei o hidratante, já é o terceiro que compro!",
    reply: "Que alegria, Luiza! Obrigada por escolher a Lumi de novo.",
    status: "queued",
  },
  {
    id: "renata",
    platform: facebook,
    author: "Renata Alves",
    postedAt: "2026-12-15T09:12:00-03:00",
    intent: "dúvida de entrega",
    comment: "Se eu comprar hoje chega antes do Natal em Recife?",
    reply:
      "Oi, Renata! Para Recife, os pedidos feitos até 18/12 chegam antes do Natal.",
    status: "queued",
  },
]

const now = "2026-12-15T10:00:00-03:00"

const wait = (ms: number) =>
  new Promise((resolve) => window.setTimeout(resolve, ms))

const published = (item: ReplyItem): ReplyItem => ({
  ...item,
  status: "sent",
  sentAt: now,
  href: "https://www.facebook.com/lumicosmeticos",
})

export default function ReplyQueueFailedSend() {
  const [items, setItems] = useState(approved)

  const patch = (id: string, change: (item: ReplyItem) => ReplyItem) =>
    setItems((list) =>
      list.map((item) => (item.id === id ? change(item) : item)),
    )

  const sendQueued = async () => {
    await wait(800)
    setItems((list) =>
      list.map((item) => {
        if (item.status !== "queued") return item
        return item.id === "renata"
          ? { ...item, status: "failed", note: "o Facebook não respondeu" }
          : published(item)
      }),
    )
  }

  const act = (action: ReplyAction, item: ReplyItem) => {
    if (action === "retry") patch(item.id, published)
    if (action === "direct")
      patch(item.id, (current) => ({
        ...current,
        status: "sent",
        sentAt: now,
      }))
    if (action === "discard")
      patch(item.id, (current) => ({ ...current, status: "skipped" }))
    if (action === "undo")
      patch(item.id, (current) => ({ ...current, status: "suggested" }))
    if (action === "send")
      patch(item.id, (current) => ({ ...current, status: "queued" }))
  }

  return (
    <PendingRequests
      title="Respostas aprovadas"
      items={items}
      now={now}
      agentHue="mare"
      onAction={act}
      onSendApproved={sendQueued}
      className="w-full max-w-2xl"
    />
  )
}
