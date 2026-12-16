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
    alt: "Canyon in warm tones, with a river in the background",
    name: "holiday-kit-photo-1.jpg",
    width: 800,
    height: 608,
  },
  {
    src: "/scenery/natural-arch.jpg",
    alt: "Rock arch beside a blue sea",
    name: "holiday-kit-photo-2.jpg",
    width: 800,
    height: 622,
  },
]

const briefing: FileAttachment = {
  name: "holiday-briefing.pdf",
  size: 240 * 1024,
  type: "application/pdf",
}

export default function MessageAttachmentsDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <UserMessage
        text="New Holiday Kit photos for the carousel. The briefing is attached too."
        attachments={<MessageAttachments media={photos} files={[briefing]} />}
      />
      <AgentMessage agentName="Designer">
        <p>
          I put together the carousel cover with the warm light from your
          photos:
        </p>
        <MessageImage
          src="/scenery/kanab-canyon.jpg"
          alt="Holiday Kit carousel cover: stone towers in the mist above a stream"
          width={690}
          height={800}
        />
        <p>If you like it, I'll do the other two in the same style.</p>
      </AgentMessage>
    </div>
  )
}
