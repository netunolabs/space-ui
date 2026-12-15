import { useCallback, useRef, useState } from "react"

import {
  AnnouncerContext,
  useAnnouncer,
} from "@/components/ui/ai-chat/announcer"
import { Button } from "@/components/ui/button"

function AskForReply() {
  const { announce, region } = useAnnouncer()
  const [writing, setWriting] = useState(false)

  const toggle = () => {
    setWriting(!writing)
    announce(writing ? "" : "Mídia paga está escrevendo")
  }

  return (
    <>
      <Button size="sm" variant="outline" onClick={toggle}>
        {writing ? "Cancelar a resposta" : "Pedir a verba da semana"}
      </Button>
      {region}
    </>
  )
}

type Message = { id: number; text: string }

export default function AnnouncerRetract() {
  const [queue, setQueue] = useState<Message[]>([])
  const lastId = useRef(0)

  const announce = useCallback((text: string) => {
    lastId.current += 1
    const id = lastId.current
    setQueue((current) => [...current, { id, text }].slice(-3))
    return () => setQueue((current) => current.filter((item) => item.id !== id))
  }, [])

  return (
    <AnnouncerContext.Provider value={announce}>
      <div className="grid w-full max-w-md justify-items-start gap-3 text-sm">
        <AskForReply />
        <div className="w-full rounded-lg bg-surface-recessed px-3 py-2">
          <p className="text-xs text-muted-foreground">Região do app</p>
          <ol aria-live="polite" className="mt-1 grid min-h-5 gap-0.5">
            {queue.map((message) => (
              <li key={message.id}>{message.text}</li>
            ))}
          </ol>
        </div>
      </div>
    </AnnouncerContext.Provider>
  )
}
