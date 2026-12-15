import { useRef, useState } from "react"

import { Composer, type ComposerApi } from "@/components/ui/ai-chat/composer"
import {
  MessageQueue,
  type QueuedMessage,
} from "@/components/ui/ai-chat/message-queue"
import { SendButton } from "@/components/ui/ai-chat/send-button"

const waiting: QueuedMessage[] = [
  { id: "foto", text: "Usa a foto 2 no carrossel", attachments: 1 },
  { id: "sexta", text: "Depois agenda para sexta às 18h" },
]

export default function QueuedMessagesListDemo() {
  const composer = useRef<ComposerApi>(null)
  const lastId = useRef(0)
  const [queue, setQueue] = useState(waiting)
  const [working, setWorking] = useState(true)
  const [draft, setDraft] = useState("Troca #natal por #kitnatal nas legendas")

  const remove = (message: QueuedMessage) =>
    setQueue((current) => current.filter((item) => item.id !== message.id))

  const send = () => {
    const text = draft.trim()
    if (!text) return
    if (working) {
      lastId.current += 1
      const id = `fila-${lastId.current}`
      setQueue((current) => [...current, { id, text }])
    }
    setWorking(true)
    setDraft("")
  }

  return (
    <div className="w-full max-w-2xl">
      <MessageQueue
        messages={queue}
        agentName="a Mídia paga"
        defaultOpen
        onSendNow={remove}
        onDelete={remove}
        onEdit={(message, text) =>
          setQueue((current) =>
            current.map((item) =>
              item.id === message.id ? { ...item, text } : item,
            ),
          )
        }
        onReorder={(ids) =>
          setQueue((current) =>
            ids.flatMap((id) => current.filter((item) => item.id === id)),
          )
        }
        finalFocus={() => composer.current?.editor()}
      />
      <Composer
        apiRef={composer}
        label="Mensagem para Mídia paga"
        placeholder={
          working
            ? "Mande mais instruções ou espere terminar"
            : "Peça algo à Mídia paga"
        }
        value={draft}
        onValueChange={setDraft}
        onSubmit={send}
        end={
          <SendButton
            working={working}
            hasDraft={draft.trim() !== ""}
            stopHint="Parar a Mídia paga"
            onSend={send}
            onStop={() => setWorking(false)}
          />
        }
      />
    </div>
  )
}
