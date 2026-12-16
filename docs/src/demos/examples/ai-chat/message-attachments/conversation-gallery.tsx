import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import {
  ImageViewer,
  type MediaItem,
} from "@/components/ui/ai-chat/image-viewer"
import {
  MessageAttachments,
  MessageImage,
} from "@/components/ui/ai-chat/message-attachments"
import { UserMessage } from "@/components/ui/ai-chat/user-message"

const references: MediaItem[] = [
  {
    src: "/scenery/natural-arch.jpg",
    alt: "Rock arch beside a blue sea",
    name: "beach-reference.jpg",
    caption: "Reference 1: the beach the client sent",
  },
  {
    src: "/scenery/calm-sea.jpg",
    alt: "Calm sea with a sailboat under light clouds",
    name: "sailboat-reference.jpg",
    caption: "Reference 2: the sailboat in the late afternoon",
  },
]

const mockup: MediaItem = {
  src: "/scenery/white-terraces.jpg",
  alt: "Summer storefront preview: white terraces reflected in a lake",
  caption: "Summer storefront preview",
  width: 800,
  height: 489,
}

const everyImage = [...references, mockup]

export default function MessageAttachmentsConversationGallery() {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState(0)
  const openAt = (index: number) => {
    setCurrent(index)
    setOpen(true)
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-6">
      <UserMessage
        text="Two references for the summer storefront."
        attachments={
          <MessageAttachments media={references} onOpenMedia={openAt} />
        }
      />
      <AgentMessage agentName="Designer">
        <p>I combined the two in a storefront preview:</p>
        <MessageImage
          src={mockup.src}
          alt={mockup.alt}
          width={mockup.width}
          height={mockup.height}
          onOpen={() => openAt(references.length)}
        />
      </AgentMessage>
      <ImageViewer
        items={everyImage}
        index={current}
        onIndexChange={setCurrent}
        open={open}
        onOpenChange={setOpen}
      />
    </div>
  )
}
