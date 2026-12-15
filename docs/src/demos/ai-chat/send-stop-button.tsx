import { useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import { SendButton } from "@/components/ui/ai-chat/send-button"

export default function SendStopButtonDemo() {
  const [draft, setDraft] = useState("Usa a foto 2, não a 1")
  const [working, setWorking] = useState(true)

  const deliver = () => {
    setDraft("")
    setWorking(true)
  }

  return (
    <div className="w-full max-w-2xl pt-24">
      <Composer
        label="Mensagem para Mídia paga"
        placeholder={
          working
            ? "Mande mais instruções ou espere terminar"
            : "Peça algo à Mídia paga"
        }
        value={draft}
        onValueChange={setDraft}
        onSubmit={deliver}
        end={
          <SendButton
            hasDraft={draft.trim() !== ""}
            working={working}
            stopHint="Parar a Mídia paga"
            onSend={deliver}
            onStop={() => setWorking(false)}
            onOption={(option) => {
              if (option === "now") deliver()
            }}
          />
        }
      />
    </div>
  )
}
