import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import type { MediaItem } from "@/components/ui/ai-chat/image-viewer"
import {
  type FileAttachment,
  MessageAttachments,
  MessageImage,
} from "@/components/ui/ai-chat/message-attachments"
import { UserMessage } from "@/components/ui/ai-chat/user-message"

const photos: MediaItem[] = [
  {
    src: "/scenery/zoroaster-peak.jpg",
    alt: "Cânion em tons quentes, com um rio ao fundo",
    name: "foto-kit-natal-1.jpg",
    width: 800,
    height: 608,
  },
  {
    src: "/scenery/natural-arch.jpg",
    alt: "Arco de rocha à beira de um mar azul",
    name: "foto-kit-natal-2.jpg",
    width: 800,
    height: 622,
  },
]

const briefing: FileAttachment = {
  name: "briefing-natal.pdf",
  size: 240 * 1024,
  type: "application/pdf",
}

export default function MessageAttachmentsDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <UserMessage
        text="Fotos novas do Kit Natal para o carrossel. O briefing vai junto."
        attachments={<MessageAttachments media={photos} files={[briefing]} />}
      />
      <AgentMessage agentName="Designer">
        <p>Montei a capa do carrossel com a luz quente das suas fotos:</p>
        <MessageImage
          src="/scenery/kanab-canyon.jpg"
          alt="Capa do carrossel do Kit Natal: torres de pedra na névoa sobre um riacho"
          width={690}
          height={800}
        />
        <p>Se gostar, sigo com as outras duas no mesmo estilo.</p>
      </AgentMessage>
    </div>
  )
}
