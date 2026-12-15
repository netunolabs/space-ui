import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { CopyBlock } from "@/components/ui/ai-chat/copy-block"

const caption =
  "Presente que cuida de quem você ama. O Kit Natal Lumi chega em até 2 dias úteis. #presentedenatal #skincare"

const bioLink =
  "https://example.com/kit-natal?utm_source=instagram&utm_medium=bio&utm_campaign=kit_natal_2026&utm_content=carrossel_1"

export default function CopyBlockDemo() {
  return (
    <AgentMessage agentName="Community manager" className="w-full max-w-xl">
      <p>A legenda do carrossel e o link da bio, prontos para colar:</p>
      <CopyBlock
        label="Legenda"
        text={caption}
        limit={2200}
        announcement="Legenda copiada"
      />
      <CopyBlock
        label="Link com UTM"
        variant="code"
        text={bioLink}
        announcement="Link copiado"
      />
    </AgentMessage>
  )
}
