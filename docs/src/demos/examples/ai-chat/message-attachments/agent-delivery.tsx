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
    alt: "Late afternoon sky in red and gold over the forest",
    name: "new-years-eve-stories-1.jpg",
    width: 800,
    height: 493,
  },
  {
    src: "/scenery/calm-sea.jpg",
    alt: "Calm sea with a sailboat under light clouds",
    name: "new-years-eve-stories-2.jpg",
    width: 800,
    height: 521,
  },
]

const documents: FileAttachment[] = [
  { name: "new-years-eve-script.docx", size: 38_912 },
  { name: "january-goals.csv", size: 6_144, type: "text/csv" },
]

function saveImage(item: MediaItem) {
  if (!item.src) return
  const anchor = document.createElement("a")
  anchor.href = item.src
  anchor.download = item.name ?? "image.jpg"
  anchor.click()
}

export default function MessageAttachmentsAgentDelivery() {
  const [openFile, setOpenFile] = useState<string>()

  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <AgentMessage agentName="Designer">
        <p>
          The New Year's Eve stories are ready, with the script and the goals:
        </p>
        <MessageAttachments
          from="agent"
          media={stories}
          files={documents}
          onOpenFile={(file) => setOpenFile(file.name)}
          onDownload={saveImage}
        />
      </AgentMessage>
      <p role="status" className="px-2 text-[13px] text-muted-foreground">
        {openFile && `You opened ${openFile}.`}
      </p>
    </div>
  )
}
