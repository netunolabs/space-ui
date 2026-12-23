import { IconMessageReply, IconMoodPlus } from "@tabler/icons-react"

import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import { ChatTime } from "@/components/ui/ai-chat/chat-time"
import { MessageAction } from "@/components/ui/ai-chat/message-actions"
import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"
import {
  ThreadDivider,
  ThreadMessage,
} from "@/components/ui/ai-chat/thread-message"

const actions = (
  <>
    <MessageAction label="Add a reaction" icon={IconMoodPlus} />
    <MessageAction label="Reply" icon={IconMessageReply} />
  </>
)

export default function ThreadMessageDemo() {
  return (
    <div className="w-full max-w-xl">
      <ThreadDivider>Monday, December 14</ThreadDivider>
      <ThreadMessage
        avatar={<PersonAvatar name="Ana Ribeiro" size={32} />}
        name="Ana Ribeiro"
        time={<ChatTime date="2026-12-14T14:32:00-03:00" />}
        actions={actions}
      >
        Can we move the launch to Thursday? The photos arrive tomorrow.
      </ThreadMessage>
      <ThreadMessage
        avatar={<AgentAvatar hue="tide" size={32} />}
        name="Paid media"
        tag="Agent"
        time={<ChatTime date="2026-12-14T14:33:00-03:00" />}
        actions={actions}
      >
        <p>
          Yes. <strong>Thursday</strong> costs 12% less per click, because fewer
          brands advertise after Wednesday.
        </p>
      </ThreadMessage>
    </div>
  )
}
