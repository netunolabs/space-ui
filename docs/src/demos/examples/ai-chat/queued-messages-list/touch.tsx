import { useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import { MentionPill } from "@/components/ui/ai-chat/mention-pill"
import {
  MessageQueue,
  type QueuedMessage,
} from "@/components/ui/ai-chat/message-queue"

const waiting: QueuedMessage[] = [
  {
    id: "compare",
    text: "See if @Black Friday sold more than @Customer Week",
    preview: (
      <>
        See if <MentionPill kind="campaign" label="Black Friday" /> sold more
        than{" "}
        <MentionPill kind="campaign" label="Customer Week" status="ended" />
      </>
    ),
  },
  {
    id: "repost",
    text: "Repost @Braids tutorial on Stories",
    preview: (
      <>
        Repost{" "}
        <MentionPill kind="post" platform="tiktok" label="Braids tutorial" /> in
        Stories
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
        agentName="Analysis"
        touch
        defaultOpen
        onSendNow={drop}
        onDelete={drop}
      />
      <Composer
        touch
        label="Message to Analysis"
        placeholder="Send more instructions"
        shortcut={null}
      />
    </div>
  )
}
