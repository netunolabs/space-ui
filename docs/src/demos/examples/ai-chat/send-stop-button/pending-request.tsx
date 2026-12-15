import { IconMessageQuestion } from "@tabler/icons-react"
import { useRef, useState } from "react"

import { formatCount } from "@/components/ui/ai-chat/chat-format"
import { Composer, type ComposerApi } from "@/components/ui/ai-chat/composer"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { Button } from "@/components/ui/button"

type Note = { id: number; text: string }

export default function SendButtonPendingRequest() {
  const composer = useRef<ComposerApi>(null)
  const [answered, setAnswered] = useState(false)
  const [note, setNote] = useState("Usa a foto 2 na capa, não a 1")
  const [waiting, setWaiting] = useState<Note[]>([])
  const [delivered, setDelivered] = useState<Note[]>([])

  const send = () => {
    const next = { id: waiting.length + delivered.length, text: note.trim() }
    if (answered) setDelivered((list) => [...list, next])
    else setWaiting((list) => [...list, next])
    setNote("")
  }

  const approve = () => {
    setAnswered(true)
    setDelivered((list) => [...list, ...waiting])
    setWaiting([])
    composer.current?.focus()
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      {delivered.map((item) => (
        <UserMessage key={item.id} text={item.text} />
      ))}
      {!answered && (
        <section
          aria-label="Pergunta da Mídia paga"
          className="flex items-center gap-2 rounded-xl bg-surface-raised px-3 py-2 text-[13px] shadow-composer"
        >
          <IconMessageQuestion
            aria-hidden="true"
            className="size-4 shrink-0 text-icon"
          />
          <span className="min-w-0 flex-1">
            Subo o orçamento do Natal para R$ 1.500 por dia?
          </span>
          <Button size="compact" onClick={approve}>
            Aprovar
          </Button>
        </section>
      )}
      <Composer
        apiRef={composer}
        label="Mensagem para Mídia paga"
        shortcut={null}
        placeholder="Peça algo à Mídia paga"
        value={note}
        onValueChange={setNote}
        onSubmit={send}
        end={
          <SendButton
            hasDraft={note.trim() !== ""}
            pendingRequest={!answered}
            onSend={send}
          />
        }
      />
      {waiting.length > 0 && (
        <p className="px-1 text-xs text-muted-foreground">
          {formatCount(waiting.length, "mensagem espera", "mensagens esperam")}{" "}
          a sua resposta
        </p>
      )}
    </div>
  )
}
