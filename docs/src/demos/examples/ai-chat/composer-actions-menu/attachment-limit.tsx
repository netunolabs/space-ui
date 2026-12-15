import { useRef, useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import {
  type ComposerAttachment,
  ComposerAttachments,
} from "@/components/ui/ai-chat/composer-attachments"
import { ComposerMenu } from "@/components/ui/ai-chat/composer-menu"

const LIMIT = 3
const reason = `Limite de ${LIMIT} anexos por mensagem`
const names = new Intl.ListFormat("pt-BR", { type: "conjunction" })

export default function ComposerMenuAttachmentLimit() {
  const count = useRef(0)
  const [files, setFiles] = useState<ComposerAttachment[]>([
    { id: "nota-1", name: "nota-fiscal-1204.pdf", kind: "file" },
    { id: "nota-2", name: "comprovante-pix.pdf", kind: "file" },
  ])
  const [error, setError] = useState<string>()
  const full = files.length >= LIMIT

  const add = (picked: File[]) => {
    const added = picked.map((file): ComposerAttachment => {
      count.current += 1
      return { id: `envio-${count.current}`, name: file.name, kind: "file" }
    })
    const skipped = picked.slice(Math.max(0, LIMIT - files.length))
    setError(
      skipped.length > 0
        ? `Não deu para anexar ${names.format(skipped.map((file) => file.name))}: o limite é de ${LIMIT} anexos por mensagem`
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
      label="Mensagem para Atendimento"
      shortcut={null}
      placeholder="Conte o que aconteceu com o pedido"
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
