import { useRef, useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import { ComposerMenu } from "@/components/ui/ai-chat/composer-menu"
import { ModelPicker } from "@/components/ui/ai-chat/model-picker"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import { UserMessage } from "@/components/ui/ai-chat/user-message"

type Message = { id: number; text: string }

export default function ComposerDemo() {
  const [draft, setDraft] = useState(
    "Pausa os anúncios com CPA acima de R$ 30 e me mostra o que sobrou.",
  )
  const [messages, setMessages] = useState<Message[]>([])
  const nextId = useRef(0)

  const submit = (text: string) => {
    nextId.current += 1
    const id = nextId.current
    setMessages((current) => [...current, { id, text }])
    setDraft("")
  }

  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      {messages.map((message) => (
        <UserMessage key={message.id} text={message.text} />
      ))}
      <Composer
        label="Mensagem para Mídia paga"
        placeholder="Peça algo à Mídia paga. Use @ para citar campanhas e posts"
        value={draft}
        onValueChange={setDraft}
        onSubmit={submit}
        start={
          <>
            <ComposerMenu />
            <ModelPicker
              defaultValue="opus-5.5"
              models={[
                { value: "opus-5.5", name: "Opus 5.5" },
                { value: "sonnet-4.6", name: "Sonnet 4.6" },
                { value: "haiku-4.5", name: "Haiku 4.5" },
              ]}
            />
          </>
        }
        end={
          <SendButton
            hasDraft={draft.trim() !== ""}
            onSend={() => submit(draft.trim())}
          />
        }
      />
    </div>
  )
}
