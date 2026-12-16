import { IconCalendarRepeat, IconPin, IconPinnedOff } from "@tabler/icons-react"
import { useState } from "react"

import { ChatProse } from "@/components/ui/ai-chat/chat-prose"
import { CopyAction } from "@/components/ui/ai-chat/icon-action"
import {
  MessageAction,
  MessageActions,
} from "@/components/ui/ai-chat/message-actions"

const digest =
  "Monday: 4 posts published, 126 comments answered and $1,240 invested in ads. Nothing needs you today."

export default function MessageActionBarOwnMessage() {
  const [pinned, setPinned] = useState(false)

  return (
    <article className="group/message w-full max-w-xl">
      <h4 className="mb-1 text-xs font-medium text-muted-foreground">
        Daily summary · 8:00 routine
      </h4>
      <ChatProse>
        <p>{digest}</p>
      </ChatProse>
      <MessageActions time="2026-12-14T08:00:00-03:00">
        <CopyAction size="xs" side="bottom" text={digest} />
        <MessageAction
          label={pinned ? "Unpin" : "Pin to the top"}
          icon={pinned ? IconPinnedOff : IconPin}
          onClick={() => setPinned(!pinned)}
        />
        <MessageAction
          label="Reschedule the routine"
          icon={IconCalendarRepeat}
          disabledReason="Only the person who created the routine can reschedule it"
        />
      </MessageActions>
    </article>
  )
}
