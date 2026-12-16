import { useRef, useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import {
  type ComposerAttachment,
  ComposerAttachments,
} from "@/components/ui/ai-chat/composer-attachments"
import { ComposerMenu } from "@/components/ui/ai-chat/composer-menu"

export default function ComposerActionsMenuDemo() {
  const [files, setFiles] = useState<ComposerAttachment[]>([])
  const nextId = useRef(0)

  const attach = (picked: File[]) => {
    const added = picked.map((file): ComposerAttachment => {
      nextId.current += 1
      return { id: `file-${nextId.current}`, name: file.name, kind: "file" }
    })
    setFiles((current) => [...current, ...added])
  }

  return (
    <div className="w-full max-w-2xl pt-40">
      <Composer
        label="Message to Paid media"
        placeholder="Ask Paid media for something. Use @ to mention campaigns and posts"
        onFiles={attach}
        tray={
          <ComposerAttachments
            items={files}
            onRemove={(id) =>
              setFiles((current) => current.filter((file) => file.id !== id))
            }
          />
        }
        start={<ComposerMenu defaultOpen />}
      />
    </div>
  )
}
