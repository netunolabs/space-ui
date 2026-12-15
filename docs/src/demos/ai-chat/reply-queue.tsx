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
  directLabel: "Mandar no direct",
}

const comments: ReplyItem[] = [
  {
    id: "mari",
    platform: instagram,
    author: "@mari.souza",
    postedAt: "2026-12-12T14:48:00-03:00",
    intent: "reclamação",
    intentTone: "negative",
    comment: "Meu kit chegou sem o sérum.",
    reply:
      "Oi, Mari! Sentimos muito. Já te chamamos no direct para enviar o sérum hoje.",
  },
  {
    id: "carol",
    platform: instagram,
    author: "@carol.lima",
    postedAt: "2026-12-12T14:40:00-03:00",
    intent: "dúvida de preço",
    comment: "Quanto tá o kit? Vem com nécessaire?",
    reply:
      "Oi, Carol! O Kit Natal sai por R$ 189,90 e já vem com a nécessaire. O link está na bio.",
  },
  {
    id: "bia",
    platform: instagram,
    author: "@bia.ferraz",
    postedAt: "2026-12-12T14:26:00-03:00",
    intent: "reação ao produto",
    intentTone: "negative",
    comment: "Tive alergia com o sérum, meu rosto ficou todo vermelho.",
  },
  {
    id: "joao",
    platform: instagram,
    author: "@joao.pedro",
    postedAt: "2026-12-12T14:00:00-03:00",
    intent: "dúvida",
    comment: "Vocês testam em animais?",
    status: "queued",
    reply:
      "Oi, João! Não testamos em animais, e todos os produtos Lumi são veganos.",
  },
]

const filters: QueueFilter[] = [
  { value: "all", label: "Todos" },
  {
    value: "negative",
    label: "Negativos",
    match: (item) => item.intentTone === "negative",
  },
  {
    value: "questions",
    label: "Perguntas",
    match: (item) => item.intent.startsWith("dúvida"),
  },
  {
    value: "open",
    label: "Sem resposta",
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
    const note = action === "forward" ? "Júlia, do SAC, foi avisada" : undefined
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
      title="4 comentários novos"
      summary="2 precisam de atenção"
      items={items}
      filters={filters}
      now={now}
      sensitiveHint="O Community manager não sugere resposta para saúde, ameaça ou dado pessoal."
      onAction={act}
      onReplyChange={(id, reply) => update(id, { reply })}
      onApproveAll={approveAll}
      onSendApproved={sendApproved}
      className="w-full max-w-2xl"
    />
  )
}
