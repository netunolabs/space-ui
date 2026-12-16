import { useRef, useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import {
  type ComposerAttachment,
  ComposerAttachments,
} from "@/components/ui/ai-chat/composer-attachments"
import { ComposerMenu } from "@/components/ui/ai-chat/composer-menu"

const LIMIT = 3
const reason = `Limit of ${LIMIT} attachments per message`
const names = new Intl.ListFormat("en-US", { type: "conjunction" })

export default function ComposerMenuAttachmentLimit() {
  const count = useRef(0)
  const [files, setFiles] = useState<ComposerAttachment[]>([
    { id: "invoice-1", name: "invoice-1204.pdf", kind: "file" },
    { id: "invoice-2", name: "pix-receipt.pdf", kind: "file" },
  ])
  const [error, setError] = useState<string>()
  const full = files.length >= LIMIT

  const add = (picked: File[]) => {
    const added = picked.map((file): ComposerAttachment => {
      count.current += 1
      return { id: `upload-${count.current}`, name: file.name, kind: "file" }
    })
    const skipped = picked.slice(Math.max(0, LIMIT - files.length))
    setError(
      skipped.length > 0
        ? `Couldn't attach ${names.format(skipped.map((file) => file.name))}: the limit is ${LIMIT} attachments per message`
        : undefined,
    )
    setFiles((list) => [...list, ...added].slice(0, LIMIT))
  }

  const remove = (id: string) => {
    setError(undefined)
    setFiles((list) => list.filter((file) => file.id !== id))
  }

  return (
    <Composer
      className="w-full max-w-xl"
      label="Message to Support"
      shortcut={null}
      placeholder="Tell us what happened with the order"
      onFiles={add}
      tray={
        <ComposerAttachments items={files} error={error} onRemove={remove} />
      }
      start={
        <ComposerMenu
          actions={["file", "media", "mention"]}
          disabledReasons={full ? { file: reason, media: reason } : undefined}
        />
      }
    />
  )
}
