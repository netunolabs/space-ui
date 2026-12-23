import { useState } from "react"

import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"
import { ReactionBar } from "@/components/ui/ai-chat/reaction-bar"
import { ReplySummary } from "@/components/ui/ai-chat/reply-summary"
import { ThreadMessage } from "@/components/ui/ai-chat/thread-message"

export default function ThreadMessageWithReactionsAndReplies() {
  const [mine, setMine] = useState(false)

  return (
    <ThreadMessage
      className="w-full max-w-lg"
      avatar={<PersonAvatar name="Leo Martins" size={32} />}
      name="Leo Martins"
      time="14:32"
      after={
        <>
          <ReactionBar
            items={[{ emoji: "👍", count: mine ? 3 : 2, mine }]}
            onToggle={() => setMine((now) => !now)}
          />
          <ReplySummary
            avatars={<PersonAvatar name="Ana Ribeiro" size={20} />}
            label="2 replies"
            detail="last one 5 min ago"
          />
        </>
      }
    >
      The second cover got twice as many saves. Let's use that one.
    </ThreadMessage>
  )
}
