import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import type { MediaItem } from "@/components/ui/ai-chat/image-viewer"
import {
  type FileAttachment,
  MessageAttachments,
} from "@/components/ui/ai-chat/message-attachments"

const stories: MediaItem[] = [
  {
    src: "/scenery/twilight.jpg",
    alt: "Céu de fim de tarde em vermelho e dourado sobre a floresta",
    name: "stories-reveillon-1.jpg",
    width: 800,
    height: 493,
  },
  {
    src: "/scenery/calm-sea.jpg",
    alt: "Mar calmo com um veleiro sob nuvens claras",
    name: "stories-reveillon-2.jpg",
    width: 800,
    height: 521,
  },
]

const documents: FileAttachment[] = [
  { name: "roteiro-reveillon.docx", size: 38_912 },
  { name: "metas-janeiro.csv", size: 6_144, type: "text/csv" },
]

function saveImage(item: MediaItem) {
  if (!item.src) return
  const anchor = document.createElement("a")
  anchor.href = item.src
  anchor.download = item.name ?? "imagem.jpg"
  anchor.click()
}

export default function MessageAttachmentsAgentDelivery() {
  const [openFile, setOpenFile] = useState<string>()

  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <AgentMessage agentName="Designer">
        <p>Os stories de Réveillon estão prontos, com o roteiro e as metas:</p>
        <MessageAttachments
          from="agent"
          media={stories}
          files={documents}
          onOpenFile={(file) => setOpenFile(file.name)}
          onDownload={saveImage}
        />
      </AgentMessage>
      <p role="status" className="px-2 text-[13px] text-muted-foreground">
        {openFile && `Você abriu ${openFile}.`}
      </p>
    </div>
  )
}
