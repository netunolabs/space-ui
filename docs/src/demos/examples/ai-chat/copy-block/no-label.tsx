import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { CopyBlock } from "@/components/ui/ai-chat/copy-block"

const hashtags =
  "#presentedenatal #skincare #kitnatal #cuidadodiario #presentecriativo #lumicosmeticos"

export default function CopyBlockNoLabel() {
  return (
    <AgentMessage agentName="Community manager" className="w-full max-w-xl">
      <p>As hashtags que mais trouxeram alcance para os posts de presente:</p>
      <CopyBlock text={hashtags} announcement="Hashtags copiadas" />
    </AgentMessage>
  )
}
