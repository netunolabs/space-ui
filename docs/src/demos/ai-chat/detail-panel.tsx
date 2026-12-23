import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import {
  DetailPanel,
  DetailRow,
  DetailSection,
} from "@/components/ui/ai-chat/detail-panel"
import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"

export default function DetailPanelDemo() {
  return (
    <DetailPanel
      title="About this conversation"
      className="h-80 w-full max-w-xs border"
    >
      <DetailSection title="Goal">
        <p>Sell out the Holiday Kit by December 20.</p>
      </DetailSection>
      <DetailSection title="Members" end="3">
        <DetailRow
          media={<PersonAvatar name="Ana Ribeiro" size={28} />}
          title="Ana Ribeiro"
          note="(you)"
          detail="Design"
        />
        <DetailRow
          media={<PersonAvatar name="Leo Martins" size={28} />}
          title="Leo Martins"
          detail="Marketing"
        />
        <DetailRow
          media={<AgentAvatar hue="tide" size={24} status="success" />}
          title="Paid media"
          detail="Comparing the cost per click"
        />
      </DetailSection>
    </DetailPanel>
  )
}
