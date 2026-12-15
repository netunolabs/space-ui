import { useRef, useState } from "react"

import { Composer, type ComposerApi } from "@/components/ui/ai-chat/composer"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import { Button } from "@/components/ui/button"

const starters = [
  "Resuma os anúncios da última semana",
  "Sugira três Reels para o Kit Natal",
  "Monte o calendário de posts de janeiro",
]

export default function ComposerEmptyConversation() {
  const composer = useRef<ComposerApi>(null)
  const [request, setRequest] = useState("")

  const startWith = (text: string) => {
    setRequest(text)
    composer.current?.focus()
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <p className="text-center text-lg font-medium">
        Por onde a Mídia paga começa hoje?
      </p>
      <Composer
        hero
        apiRef={composer}
        label="Mensagem para Mídia paga"
        shortcut={null}
        placeholder="Descreva o que você precisa"
        value={request}
        onValueChange={setRequest}
        onSubmit={() => setRequest("")}
        end={
          <SendButton
            hasDraft={request.trim() !== ""}
            onSend={() => setRequest("")}
          />
        }
      />
      <div className="flex flex-wrap justify-center gap-2">
        {starters.map((text) => (
          <Button
            key={text}
            variant="outline"
            size="compact"
            onClick={() => startWith(text)}
          >
            {text}
          </Button>
        ))}
      </div>
    </div>
  )
}
