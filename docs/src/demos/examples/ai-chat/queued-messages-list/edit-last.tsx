import { type KeyboardEvent, useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import {
  MessageQueue,
  type QueuedMessage,
} from "@/components/ui/ai-chat/message-queue"

export default function QueuedMessagesListEditLast() {
  const [queue, setQueue] = useState<QueuedMessage[]>([
    { id: "q1", text: "Swap the Reel's music for something calmer" },
    { id: "q2", text: "Use Bia's testimonial at the end of the video" },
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
        agentName="Video editing"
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
        label="Message to Video editing"
        placeholder="Press ↑ to edit the last one in the queue"
        shortcut={null}
        editorProps={{ onKeyDown: editLast }}
        onSubmit={(text) =>
          setQueue((list) => [...list, { id: `q${Date.now()}`, text }])
        }
      />
    </div>
  )
}
