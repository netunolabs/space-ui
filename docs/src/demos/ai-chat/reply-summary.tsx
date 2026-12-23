import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"
import { ReplySummary } from "@/components/ui/ai-chat/reply-summary"

export default function ReplySummaryDemo() {
  return (
    <div className="max-w-sm text-sm">
      <p>Which of the two covers do we use on the carousel?</p>
      <ReplySummary
        avatars={
          <>
            <PersonAvatar name="Ana Ribeiro" size={20} />
            <PersonAvatar name="Leo Martins" size={20} />
            <AgentAvatar hue="tide" size={20} />
          </>
        }
        label="3 replies"
        detail="last one 5 min ago"
      />
    </div>
  )
}
