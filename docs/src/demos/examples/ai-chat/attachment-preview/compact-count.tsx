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
    id: "store-1",
    name: "storefront.jpg",
    kind: "image",
    src: "/scenery/natural-arch.jpg",
  },
  {
    id: "store-2",
    name: "indoor-display.jpg",
    kind: "image",
    src: "/scenery/calm-sea.jpg",
    uploading: true,
  },
  { id: "store-3", name: "store-floor-plan.pdf", kind: "file" },
]

export default function AttachmentPreviewCompactCount() {
  const [items, setItems] = useState(photos)
  const [note, setNote] = useState("Put together a grand opening post")

  return (
    <CollapsibleComposer
      defaultCollapsed
      className="w-full max-w-xl"
      expanded={({ collapse }) => (
        <Composer
          label="Message to Stores"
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
          label="Message to Stores"
          value={note}
          onValueChange={setNote}
          onExpand={expand}
          start={<AttachmentCount items={items} />}
        />
      )}
    />
  )
}
