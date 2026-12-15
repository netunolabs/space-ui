import { type KeyboardEvent, useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import {
  MessageQueue,
  type QueuedMessage,
} from "@/components/ui/ai-chat/message-queue"

export default function QueuedMessagesListEditLast() {
  const [queue, setQueue] = useState<QueuedMessage[]>([
    { id: "q1", text: "Troca a música do Reels por algo mais calmo" },
    { id: "q2", text: "Usa o depoimento da Bia no fim do vídeo" },
  ])
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const editLast = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    const last = queue.at(-1)
    if (event.key !== "ArrowUp" || event.currentTarget.value || !last) return
    event.preventDefault()
    setOpen(true)
    setEditingId(last.id)
  }

  return (
    <div className="w-full max-w-xl">
      <MessageQueue
        messages={queue}
        agentName="a Edição de vídeo"
        open={open}
        onOpenChange={setOpen}
        editingId={editingId}
        onEditingIdChange={setEditingId}
        onEdit={(message, text) =>
          setQueue((list) =>
            list.map((item) =>
              item.id === message.id ? { ...item, text } : item,
            ),
          )
        }
        onDelete={(message) =>
          setQueue((list) => list.filter((item) => item.id !== message.id))
        }
      />
      <Composer
        label="Mensagem para Edição de vídeo"
        placeholder="Aperte ↑ para editar a última da fila"
        shortcut={null}
        editorProps={{ onKeyDown: editLast }}
        onSubmit={(text) =>
          setQueue((list) => [...list, { id: `q${Date.now()}`, text }])
        }
      />
    </div>
  )
}
