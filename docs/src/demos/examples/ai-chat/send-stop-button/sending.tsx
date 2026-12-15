import { useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import { UserMessage } from "@/components/ui/ai-chat/user-message"

type Saved = { id: number; text: string }

const saveMessage = (text: string) =>
  new Promise<string>((resolve) => window.setTimeout(resolve, 1500, text))

const typedWhileSaving = (current: string, sent: string) => {
  const typed = current.trimStart()
  return typed.startsWith(sent) ? typed.slice(sent.length).trimStart() : current
}

export default function SendButtonSending() {
  const [draft, setDraft] = useState(
    "Troca a legenda do post de sexta pela versão 2",
  )
  const [sending, setSending] = useState(false)
  const [failed, setFailed] = useState(false)
  const [saved, setSaved] = useState<Saved[]>([])
  const hasDraft = draft.trim() !== ""

  const send = async () => {
    const text = draft.trim()
    setSending(true)
    setFailed(false)
    try {
      await saveMessage(text)
      setSaved((list) => [...list, { id: list.length, text }])
      setDraft((current) => typedWhileSaving(current, text))
    } catch {
      setFailed(true)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      {saved.map((message) => (
        <UserMessage key={message.id} text={message.text} />
      ))}
      <Composer
        label="Mensagem para Community manager"
        shortcut={null}
        placeholder="Peça algo ao Community manager"
        value={draft}
        onValueChange={setDraft}
        canSubmit={hasDraft && !sending}
        onSubmit={() => void send()}
        notice={
          failed && (
            <p
              role="alert"
              className="mx-2 mt-2 text-[13px] text-status-danger-text"
            >
              Não deu para enviar. A mensagem continua no campo.
            </p>
          )
        }
        end={
          <SendButton
            hasDraft={hasDraft}
            sending={sending}
            onSend={() => void send()}
          />
        }
      />
    </div>
  )
}
