import { useState } from "react"

import { ActionReceipt } from "@/components/ui/ai-chat/action-receipt"
import { formatTime } from "@/components/ui/ai-chat/chat-format"

const reply = [
  { label: "Comentário", value: "@carol.mendes: Chega antes do dia 24?" },
  {
    label: "Resposta",
    value: "Chega sim! Pedidos até 20/12 têm entrega garantida.",
  },
  { label: "Publicada", value: "qui, 10 dez, 15:42" },
  { label: "ID no Instagram", value: "18039 5521 7764 0193", mono: true },
]

const replyLink = {
  href: "https://www.instagram.com/p/kit-natal-2026/",
  label: "Ver resposta",
}

export default function ActionReceiptIrreversible() {
  const [deletedAt, setDeletedAt] = useState<Date>()
  const remove = {
    label: "Apagar resposta",
    onClick: () => setDeletedAt(new Date()),
  }

  return (
    <div className="grid w-full max-w-xl gap-1">
      <ActionReceipt
        link={deletedAt ? undefined : replyLink}
        meta="Aprovado por você"
        details={reply}
        action={deletedAt ? undefined : remove}
      >
        Respondeu @carol.mendes às 15:42
      </ActionReceipt>
      {deletedAt && (
        <ActionReceipt announce>
          {`Apagou a resposta para @carol.mendes às ${formatTime(deletedAt)}`}
        </ActionReceipt>
      )}
    </div>
  )
}
