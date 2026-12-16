import { useState } from "react"

import type { MediaItem } from "@/components/ui/ai-chat/image-viewer"
import { MessageAttachments } from "@/components/ui/ai-chat/message-attachments"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { Button } from "@/components/ui/button"

const backstage: MediaItem[] = [
  {
    src: "/scenery/pink-terraces.jpg",
    alt: "Pink terraces with steam stepping down to a lake",
    name: "shoot-behind-the-scenes-1.jpg",
    width: 800,
    height: 498,
  },
  {
    src: "/scenery/white-terraces.jpg",
    alt: "White limestone terraces reflected in the water",
    name: "shoot-behind-the-scenes-2.jpg",
    width: 800,
    height: 489,
  },
  {
    src: "/scenery/sierra-nevada.jpg",
    alt: "Mountains and a waterfall in golden light",
    name: "shoot-behind-the-scenes-3.jpg",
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
        text="Behind-the-scenes photos from the summer shoot."
        delivery={uploaded ? "sent" : "sending"}
        attachments={<MessageAttachments media={media} />}
      />
      <Button
        size="compact"
        variant="outline"
        onClick={() => setUploaded((current) => !current)}
      >
        {uploaded ? "Send again" : "Finish sending"}
      </Button>
    </div>
  )
}
