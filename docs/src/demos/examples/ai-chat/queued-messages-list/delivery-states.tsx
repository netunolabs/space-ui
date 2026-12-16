import { useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import {
  MessageQueue,
  type QueuedMessage,
} from "@/components/ui/ai-chat/message-queue"

const now = "2026-12-14T17:50:00-03:00"

const initial: QueuedMessage[] = [
  {
    id: "stories",
    text: "Post the behind-the-scenes Stories after the carousel",
    status: "failed",
  },
  {
    id: "budget",
    text: "Raise the budget of the repeat-buyer ad set to $80",
    status: "scheduled",
    scheduledAt: "2026-12-14T18:30:00-03:00",
  },
  {
    id: "caption",
    text: "Shorten the caption of Tuesday's post",
    attachments: 2,
  },
]

const anHourLater = (date: QueuedMessage["scheduledAt"]) =>
  new Date(new Date(date ?? now).getTime() + 60 * 60 * 1000)

export default function QueuedMessagesListDeliveryStates() {
  const [queue, setQueue] = useState(initial)

  const update = (id: string, change: Partial<QueuedMessage>) =>
    setQueue((list) =>
      list.map((item) => (item.id === id ? { ...item, ...change } : item)),
    )
  const remove = (id: string) =>
    setQueue((list) => list.filter((item) => item.id !== id))

  const sendNow = (message: QueuedMessage) => {
    update(message.id, { status: "sending" })
    window.setTimeout(() => remove(message.id), 1500)
  }

  return (
    <div className="w-full max-w-xl">
      <MessageQueue
        messages={queue}
        agentName="Community manager"
        now={now}
        defaultOpen
        onSendNow={sendNow}
        onReschedule={(message) =>
          update(message.id, {
            status: "scheduled",
            scheduledAt: anHourLater(message.scheduledAt),
          })
        }
        onDelete={(message) => remove(message.id)}
      />
      <Composer
        label="Message to Community manager"
        placeholder="Send more instructions or wait for it to finish"
        shortcut={null}
      />
    </div>
  )
}
