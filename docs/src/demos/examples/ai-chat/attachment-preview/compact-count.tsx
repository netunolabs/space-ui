import { useState } from "react"

import {
  CollapsibleComposer,
  CompactComposer,
} from "@/components/ui/ai-chat/compact-composer"
import { Composer } from "@/components/ui/ai-chat/composer"
import {
  AttachmentCount,
  type ComposerAttachment,
  ComposerAttachments,
} from "@/components/ui/ai-chat/composer-attachments"

const photos: ComposerAttachment[] = [
  {
    id: "loja-1",
    name: "fachada-loja.jpg",
    kind: "image",
    src: "/scenery/natural-arch.jpg",
  },
  {
    id: "loja-2",
    name: "vitrine-interna.jpg",
    kind: "image",
    src: "/scenery/calm-sea.jpg",
    uploading: true,
  },
  { id: "loja-3", name: "planta-da-loja.pdf", kind: "file" },
]

export default function AttachmentPreviewCompactCount() {
  const [items, setItems] = useState(photos)
  const [note, setNote] = useState("Monta um post de inauguração")

  return (
    <CollapsibleComposer
      defaultCollapsed
      className="w-full max-w-xl"
      expanded={({ collapse }) => (
        <Composer
          label="Mensagem para Lojas"
          shortcut={null}
          value={note}
          onValueChange={setNote}
          onCollapse={collapse}
          tray={
            <ComposerAttachments
              items={items}
              onRemove={(id) =>
                setItems((list) => list.filter((item) => item.id !== id))
              }
            />
          }
        />
      )}
      compact={({ expand }) => (
        <CompactComposer
          label="Mensagem para Lojas"
          value={note}
          onValueChange={setNote}
          onExpand={expand}
          start={<AttachmentCount items={items} />}
        />
      )}
    />
  )
}
