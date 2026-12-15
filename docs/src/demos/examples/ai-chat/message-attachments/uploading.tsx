import { useState } from "react"

import type { MediaItem } from "@/components/ui/ai-chat/image-viewer"
import { MessageAttachments } from "@/components/ui/ai-chat/message-attachments"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { Button } from "@/components/ui/button"

const backstage: MediaItem[] = [
  {
    src: "/scenery/pink-terraces.jpg",
    alt: "Terraços rosados com vapor descendo até um lago",
    name: "bastidores-ensaio-1.jpg",
    width: 800,
    height: 498,
  },
  {
    src: "/scenery/white-terraces.jpg",
    alt: "Terraços brancos de calcário refletidos na água",
    name: "bastidores-ensaio-2.jpg",
    width: 800,
    height: 489,
  },
  {
    src: "/scenery/sierra-nevada.jpg",
    alt: "Montanhas e uma cachoeira sob luz dourada",
    name: "bastidores-ensaio-3.jpg",
    width: 800,
    height: 476,
  },
]

export default function MessageAttachmentsUploading() {
  const [uploaded, setUploaded] = useState(false)
  const media = backstage.map((photo) => ({ ...photo, pending: !uploaded }))

  return (
    <div className="flex w-full max-w-xl flex-col items-end gap-3">
      <UserMessage
        text="Fotos dos bastidores do ensaio de verão."
        delivery={uploaded ? "sent" : "sending"}
        attachments={<MessageAttachments media={media} />}
      />
      <Button
        size="compact"
        variant="outline"
        onClick={() => setUploaded((current) => !current)}
      >
        {uploaded ? "Enviar de novo" : "Concluir o envio"}
      </Button>
    </div>
  )
}
