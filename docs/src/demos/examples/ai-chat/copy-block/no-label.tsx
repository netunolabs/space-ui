import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { CopyBlock } from "@/components/ui/ai-chat/copy-block"

const hashtags =
  "#holidaygift #skincare #holidaykit #dailycare #creativegift #lumicosmetics"

export default function CopyBlockNoLabel() {
  return (
    <AgentMessage agentName="Community manager" className="w-full max-w-xl">
      <p>The hashtags that brought the most reach to the gift posts:</p>
      <CopyBlock text={hashtags} announcement="Hashtags copied" />
    </AgentMessage>
  )
}
