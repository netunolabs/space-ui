import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"

export default function AgentAvatarSquare() {
  return (
    <ul className="grid gap-3 text-sm">
      <li className="flex items-center gap-2.5">
        <PersonAvatar name="Ana Ribeiro" size={32} />
        Ana Ribeiro
      </li>
      <li className="flex items-center gap-2.5">
        <AgentAvatar hue="tide" shape="square" size={32} />
        <span>
          Paid media <span className="text-muted-foreground">Agent</span>
        </span>
      </li>
    </ul>
  )
}
