import { useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import { MentionPill } from "@/components/ui/ai-chat/mention-pill"
import {
  MessageQueue,
  type QueuedMessage,
} from "@/components/ui/ai-chat/message-queue"

const waiting: QueuedMessage[] = [
  {
    id: "comparar",
    text: "Vê se a @Black Friday vendeu mais que a @Semana do Cliente",
    preview: (
      <>
        Vê se a <MentionPill kind="campaign" label="Black Friday" /> vendeu mais
        que a{" "}
        <MentionPill kind="campaign" label="Semana do Cliente" status="ended" />
      </>
    ),
  },
  {
    id: "repostar",
    text: "Reposta o @Tutorial de tranças nos Stories",
    preview: (
      <>
        Reposta o{" "}
        <MentionPill
          kind="post"
          platform="tiktok"
          label="Tutorial de tranças"
        />{" "}
        nos Stories
      </>
    ),
  },
]

export default function QueuedMessagesListTouch() {
  const [queue, setQueue] = useState(waiting)
  const drop = (message: QueuedMessage) =>
    setQueue((list) => list.filter((item) => item.id !== message.id))

  return (
    <div className="w-[360px] max-w-full">
      <MessageQueue
        messages={queue}
        agentName="a Análise"
        touch
        defaultOpen
        onSendNow={drop}
        onDelete={drop}
      />
      <Composer
        touch
        label="Mensagem para Análise"
        placeholder="Mande mais instruções"
        shortcut={null}
      />
    </div>
  )
}
