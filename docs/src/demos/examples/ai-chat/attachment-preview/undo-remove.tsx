import { useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import {
  type ComposerAttachment,
  ComposerAttachments,
} from "@/components/ui/ai-chat/composer-attachments"

const attached: ComposerAttachment[] = [
  {
    id: "capa",
    name: "capa-reels-natal.jpg",
    kind: "image",
    src: "/scenery/kanab-canyon.jpg",
  },
  {
    id: "unboxing",
    name: "unboxing-kit-natal.mp4",
    kind: "video",
    src: "/scenery/twilight.jpg",
    duration: 42,
  },
  { id: "roteiro", name: "roteiro-do-reels.docx", kind: "file" },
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
      label="Mensagem para Vídeos"
      shortcut={null}
      placeholder="Diga o que fazer com o material"
      defaultValue="Edita um Reels de 30 s com essas peças"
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
