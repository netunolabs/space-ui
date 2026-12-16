import { useEffect, useRef, useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import {
  type ComposerAttachment,
  ComposerAttachments,
} from "@/components/ui/ai-chat/composer-attachments"
import { ComposerMenu } from "@/components/ui/ai-chat/composer-menu"
import { fileKind } from "@/components/ui/ai-chat/file-kind"
import { ImageViewer } from "@/components/ui/ai-chat/image-viewer"
import { SendButton } from "@/components/ui/ai-chat/send-button"

const attached: ComposerAttachment[] = [
  {
    id: "window-display",
    name: "holiday-kit-window.jpg",
    kind: "image",
    src: "/scenery/pink-terraces.jpg",
  },
  {
    id: "table",
    name: "holiday-kit-table.jpg",
    kind: "image",
    src: "/scenery/calm-sea.jpg",
    uploading: true,
  },
  { id: "guide", name: "brand-guide-2026.pdf", kind: "file" },
]

export default function AttachmentPreviewDemo() {
  const [items, setItems] = useState(attached)
  const [draft, setDraft] = useState(
    "Use these photos in the carousel and follow the brand guide",
  )
  const [viewing, setViewing] = useState<string | null>(null)
  const nextId = useRef(0)
  const previews = useRef(new Set<string>())
  const uploading = items.some((item) => item.uploading)
  const photos = items.filter((item) => item.kind === "image")

  useEffect(() => {
    const urls = previews.current
    return () => {
      for (const url of urls) URL.revokeObjectURL(url)
    }
  }, [])

  const toAttachment = (file: File): ComposerAttachment => {
    nextId.current += 1
    const id = `attachment-${nextId.current}`
    if (fileKind(file) !== "image") return { id, name: file.name, kind: "file" }
    const src = URL.createObjectURL(file)
    previews.current.add(src)
    return { id, name: file.name, kind: "image", src }
  }

  const release = (gone: ComposerAttachment[]) => {
    for (const { src } of gone)
      if (src && previews.current.delete(src)) URL.revokeObjectURL(src)
  }

  const send = () => {
    release(items)
    setDraft("")
    setItems([])
  }

  const remove = (id: string) => {
    release(items.filter((item) => item.id === id))
    setItems((current) => current.filter((item) => item.id !== id))
  }

  return (
    <>
      <Composer
        className="w-full max-w-2xl"
        label="Message to Paid media"
        placeholder="Ask Paid media for something. Use @ to mention campaigns and posts"
        value={draft}
        onValueChange={setDraft}
        canSubmit={!uploading && (draft.trim() !== "" || items.length > 0)}
        onSubmit={send}
        onFiles={(files) => {
          const added = files.map(toAttachment)
          setItems((current) => [...current, ...added])
        }}
        tray={
          <ComposerAttachments
            items={items}
            onOpen={setViewing}
            onRemove={remove}
          />
        }
        start={<ComposerMenu />}
        end={
          <SendButton
            hasDraft={draft.trim() !== "" || items.length > 0}
            uploading={uploading}
            onSend={send}
          />
        }
      />
      <ImageViewer
        items={photos.map((photo) => ({
          id: photo.id,
          src: photo.src,
          name: photo.name,
          alt: `Attached photo ${photo.name}`,
        }))}
        index={Math.max(
          0,
          photos.findIndex((photo) => photo.id === viewing),
        )}
        open={viewing !== null}
        onOpenChange={(open) => {
          if (!open) setViewing(null)
        }}
      />
    </>
  )
}
