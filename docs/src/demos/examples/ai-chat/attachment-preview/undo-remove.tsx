import { useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import {
  type ComposerAttachment,
  ComposerAttachments,
} from "@/components/ui/ai-chat/composer-attachments"

const attached: ComposerAttachment[] = [
  {
    id: "cover",
    name: "holiday-reels-cover.jpg",
    kind: "image",
    src: "/scenery/kanab-canyon.jpg",
  },
  {
    id: "unboxing",
    name: "holiday-kit-unboxing.mp4",
    kind: "video",
    src: "/scenery/twilight.jpg",
    duration: 42,
  },
  { id: "script", name: "reels-script.docx", kind: "file" },
]

export default function AttachmentPreviewUndoRemove() {
  const [items, setItems] = useState(attached)

  const remove = (id: string) =>
    setItems((list) => list.filter((item) => item.id !== id))

  const restore = (back: ComposerAttachment) =>
    setItems((list) =>
      attached.filter(
        (item) => item.id === back.id || list.some(({ id }) => id === item.id),
      ),
    )

  return (
    <Composer
      className="w-full max-w-xl"
      label="Message to Videos"
      shortcut={null}
      placeholder="Say what to do with the material"
      defaultValue="Edit a 30 s Reel with these pieces"
      tray={
        <ComposerAttachments
          items={items}
          onRemove={remove}
          onRestore={restore}
        />
      }
    />
  )
}
