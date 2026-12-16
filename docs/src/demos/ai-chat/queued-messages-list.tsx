import { useRef, useState } from "react"

import { Composer, type ComposerApi } from "@/components/ui/ai-chat/composer"
import {
  MessageQueue,
  type QueuedMessage,
} from "@/components/ui/ai-chat/message-queue"
import { SendButton } from "@/components/ui/ai-chat/send-button"

const waiting: QueuedMessage[] = [
  { id: "photo", text: "Use photo 2 in the carousel", attachments: 1 },
  { id: "friday", text: "Then schedule it for Friday at 18:00" },
]

export default function QueuedMessagesListDemo() {
  const composer = useRef<ComposerApi>(null)
  const lastId = useRef(0)
  const [queue, setQueue] = useState(waiting)
  const [working, setWorking] = useState(true)
  const [draft, setDraft] = useState(
    "Swap #holiday for #holidaykit in the captions",
  )

  const remove = (message: QueuedMessage) =>
    setQueue((current) => current.filter((item) => item.id !== message.id))

  const send = () => {
    const text = draft.trim()
    if (!text) return
    if (working) {
      lastId.current += 1
      const id = `queue-${lastId.current}`
      setQueue((current) => [...current, { id, text }])
    }
    setWorking(true)
    setDraft("")
  }

  return (
    <div className="w-full max-w-2xl">
      <MessageQueue
        messages={queue}
        agentName="Paid media"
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
        label="Message to Paid media"
        placeholder={
          working
            ? "Send more instructions or wait for it to finish"
            : "Ask Paid media for something"
        }
        value={draft}
        onValueChange={setDraft}
        onSubmit={send}
        end={
          <SendButton
            working={working}
            hasDraft={draft.trim() !== ""}
            stopHint="Stop Paid media"
            onSend={send}
            onStop={() => setWorking(false)}
          />
        }
      />
    </div>
  )
}
