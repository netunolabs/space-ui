import { useEffect, useRef, useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import {
  type ComposerAttachment,
  ComposerAttachments,
} from "@/components/ui/ai-chat/composer-attachments"
import { ComposerMenu } from "@/components/ui/ai-chat/composer-menu"
import { SendButton } from "@/components/ui/ai-chat/send-button"

const MAX_MB = 10
const readable = /\.(pdf|csv|xlsx)$/i

function problemWith(file: File) {
  if (!readable.test(file.name)) return `${file.name}: formato não aceito`
  if (file.size > MAX_MB * 1024 * 1024)
    return `${file.name}: passa de ${MAX_MB} MB`
  return undefined
}

export default function AttachmentPreviewUploadCheck() {
  const nextId = useRef(0)
  const [request, setRequest] = useState(
    "Compara as vendas de novembro e dezembro",
  )
  const [items, setItems] = useState<ComposerAttachment[]>([])
  const [error, setError] = useState<string | undefined>(
    "Não deu para anexar vendas-novembro.numbers: formato não aceito",
  )
  const uploads = useRef(new Map<string, number>())
  const uploading = items.some((item) => item.uploading)
  const hasDraft = request.trim() !== "" || items.length > 0

  useEffect(() => {
    const pending = uploads.current
    return () => {
      for (const timer of pending.values()) window.clearTimeout(timer)
    }
  }, [])

  const finishUpload = (id: string) => {
    uploads.current.delete(id)
    setItems((list) =>
      list.map((item) =>
        item.id === id ? { ...item, uploading: false } : item,
      ),
    )
  }

  const add = (files: File[]) => {
    const problems = files.map(problemWith).filter(Boolean)
    setError(
      problems.length > 0
        ? `Não deu para anexar ${problems.join("; ")}`
        : undefined,
    )
    const added = files
      .filter((file) => !problemWith(file))
      .map((file): ComposerAttachment => {
        nextId.current += 1
        const id = `planilha-${nextId.current}`
        return { id, name: file.name, kind: "file", uploading: true }
      })
    for (const { id } of added)
      uploads.current.set(id, window.setTimeout(finishUpload, 1500, id))
    setItems((list) => [...list, ...added])
  }

  const remove = (id: string) => {
    window.clearTimeout(uploads.current.get(id))
    uploads.current.delete(id)
    setItems((list) => list.filter((item) => item.id !== id))
  }

  const send = () => {
    setRequest("")
    setItems([])
    setError(undefined)
  }

  return (
    <Composer
      className="w-full max-w-xl"
      label="Mensagem para Relatórios"
      shortcut={null}
      placeholder="Anexe as planilhas de vendas para comparar"
      value={request}
      onValueChange={setRequest}
      onFiles={add}
      canSubmit={hasDraft && !uploading}
      onSubmit={send}
      tray={
        <ComposerAttachments items={items} error={error} onRemove={remove} />
      }
      start={<ComposerMenu actions={["file"]} />}
      end={
        <SendButton hasDraft={hasDraft} uploading={uploading} onSend={send} />
      }
    />
  )
}
