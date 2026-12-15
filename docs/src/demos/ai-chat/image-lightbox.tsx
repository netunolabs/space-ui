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
    alt: "Cânion em tons quentes, com um rio ao fundo",
    caption: "Kit Natal em pé, luz da manhã",
    name: "kit-natal-1.jpg",
    width: 800,
    height: 608,
  },
  {
    src: "/scenery/sierra-nevada.jpg",
    alt: "Cachoeira e montanhas sob luz dourada, com um lago na frente",
    caption: "Kit Natal sobre mesa de madeira, luz quente",
    name: "kit-natal-2.jpg",
    width: 800,
    height: 476,
  },
  {
    src: "/scenery/natural-arch.jpg",
    alt: "Arco de rocha à beira de um mar azul",
    caption: "Kit Natal na pedra, com o mar ao fundo",
    name: "kit-natal-3.jpg",
    width: 800,
    height: 622,
  },
  {
    src: "/scenery/white-terraces.jpg",
    alt: "Terraços brancos de calcário refletidos num lago",
    caption: "Kit Natal com vapor e luz suave",
    name: "kit-natal-4.jpg",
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
        <p>Gerei 4 imagens para o carrossel do Kit Natal. Qual vai na capa?</p>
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
        title="Imagens do carrossel do Kit Natal"
      />
    </div>
  )
}
