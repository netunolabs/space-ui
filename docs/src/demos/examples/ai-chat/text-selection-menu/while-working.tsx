import { useId, useState } from "react"

import { ChatProse } from "@/components/ui/ai-chat/chat-prose"
import { SelectionMenu } from "@/components/ui/ai-chat/selection-menu"
import { Switch } from "@/components/ui/switch"

export default function TextSelectionMenuWhileWorking() {
  const [working, setWorking] = useState(true)
  const [quoted, setQuoted] = useState<string | null>(null)
  const switchId = useId()

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <label htmlFor={switchId} className="flex items-center gap-2 text-sm">
        <Switch id={switchId} checked={working} onCheckedChange={setWorking} />
        Agente trabalhando
      </label>
      <SelectionMenu
        disabledActions={
          working ? { adjust: "Espere o agente terminar" } : undefined
        }
        onQuote={setQuoted}
        onAdjust={(text) => setQuoted(`Ajuste: ${text}`)}
      >
        <ChatProse>
          <p>
            Para o lançamento do protetor solar, proponho três Reels por semana
            em janeiro, sempre às 19h, e um carrossel comparando FPS 30 e FPS 50
            no dia 8.
          </p>
        </ChatProse>
      </SelectionMenu>
      <p className="min-h-5 text-xs text-muted-foreground">
        {quoted && `No campo de mensagem: “${quoted}”`}
      </p>
    </div>
  )
}
