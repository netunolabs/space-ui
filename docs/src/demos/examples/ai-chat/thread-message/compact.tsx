import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import { DetailPanel } from "@/components/ui/ai-chat/detail-panel"
import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"
import { ThreadMessage } from "@/components/ui/ai-chat/thread-message"

export default function ThreadMessageCompact() {
  return (
    <DetailPanel title="Replies" className="h-72 w-full max-w-xs border">
      <div className="grid gap-1 p-4">
        <ThreadMessage
          compact
          avatar={<PersonAvatar name="Ana Ribeiro" size={24} />}
          name="Ana Ribeiro"
          time="14:35"
        >
          How much is left of the budget?
        </ThreadMessage>
        <ThreadMessage
          compact
          avatar={<AgentAvatar hue="tide" size={24} />}
          name="Paid media"
          tag="Agent"
          time="14:36"
        >
          $1,240, which covers the ads until Sunday at the current pace.
        </ThreadMessage>
      </div>
    </DetailPanel>
  )
}
