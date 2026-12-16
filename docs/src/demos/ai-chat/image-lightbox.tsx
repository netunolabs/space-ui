import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import {
  ImageViewer,
  type MediaItem,
} from "@/components/ui/ai-chat/image-viewer"
import { MessageAttachments } from "@/components/ui/ai-chat/message-attachments"

const carousel: MediaItem[] = [
  {
    src: "/scenery/zoroaster-peak.jpg",
    alt: "Canyon in warm tones, with a river in the background",
    caption: "Holiday Kit standing, morning light",
    name: "holiday-kit-1.jpg",
    width: 800,
    height: 608,
  },
  {
    src: "/scenery/sierra-nevada.jpg",
    alt: "Waterfall and mountains in golden light, with a lake in front",
    caption: "Holiday Kit on a wooden table, warm light",
    name: "holiday-kit-2.jpg",
    width: 800,
    height: 476,
  },
  {
    src: "/scenery/natural-arch.jpg",
    alt: "Rock arch beside a blue sea",
    caption: "Holiday Kit on a rock, with the sea behind it",
    name: "holiday-kit-3.jpg",
    width: 800,
    height: 622,
  },
  {
    src: "/scenery/white-terraces.jpg",
    alt: "White limestone terraces reflected in a lake",
    caption: "Holiday Kit with steam and soft light",
    name: "holiday-kit-4.jpg",
    width: 800,
    height: 489,
  },
]

export default function ImageLightboxDemo() {
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)

  return (
    <div className="relative h-80 w-full max-w-xl overflow-hidden rounded-xl border bg-background py-6">
      <AgentMessage agentName="Designer">
        <p>
          I generated 4 images for the Holiday Kit carousel. Which one goes on
          the cover?
        </p>
        <MessageAttachments
          from="agent"
          media={carousel}
          onOpenMedia={(at) => {
            setIndex(at)
            setOpen(true)
          }}
        />
      </AgentMessage>
      <ImageViewer
        inline
        items={carousel}
        index={index}
        onIndexChange={setIndex}
        open={open}
        onOpenChange={setOpen}
        title="Holiday Kit carousel images"
      />
    </div>
  )
}
