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
    alt: "Arco de rocha à beira de um mar azul",
    name: "referencia-praia.jpg",
    caption: "Referência 1: a praia que a cliente mandou",
  },
  {
    src: "/scenery/calm-sea.jpg",
    alt: "Mar calmo com um veleiro sob nuvens claras",
    name: "referencia-veleiro.jpg",
    caption: "Referência 2: o veleiro no fim da tarde",
  },
]

const mockup: MediaItem = {
  src: "/scenery/white-terraces.jpg",
  alt: "Prévia da vitrine de verão: terraços brancos refletidos num lago",
  caption: "Prévia da vitrine de verão",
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
        text="Duas referências para a vitrine de verão."
        attachments={
          <MessageAttachments media={references} onOpenMedia={openAt} />
        }
      />
      <AgentMessage agentName="Designer">
        <p>Juntei as duas numa prévia da vitrine:</p>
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
