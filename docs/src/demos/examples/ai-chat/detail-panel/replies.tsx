import { useState } from "react"

import { DetailPanel } from "@/components/ui/ai-chat/detail-panel"
import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"
import { ThreadMessage } from "@/components/ui/ai-chat/thread-message"
import { Button } from "@/components/ui/button"

const texts = [
  "The photos are in the folder.",
  "I picked the three with the box open.",
  "Can you crop them for the story?",
  "Done, in 9:16.",
]

export default function DetailPanelReplies() {
  const [count, setCount] = useState(6)

  return (
    <DetailPanel
      follow
      title="Replies"
      className="h-80 w-full max-w-xs border"
      footer={
        <Button
          size="sm"
          variant="outline"
          className="w-full"
          onClick={() => setCount((now) => now + 1)}
        >
          Receive a reply
        </Button>
      }
    >
      <div className="grid gap-1 p-4">
        {Array.from({ length: count }, (_, index) => `Reply ${index + 1}`).map(
          (id, index) => (
            <ThreadMessage
              key={id}
              compact
              avatar={<PersonAvatar name="Ana Ribeiro" size={24} />}
              name="Ana Ribeiro"
            >
              {texts[index % texts.length]}
            </ThreadMessage>
          ),
        )}
      </div>
    </DetailPanel>
  )
}
