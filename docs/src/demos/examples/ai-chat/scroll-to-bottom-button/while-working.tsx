import { useId, useRef, useState } from "react"

import { ScrollToBottom } from "@/components/ui/ai-chat/scroll-to-bottom"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"

export default function ScrollToBottomWhileWorking() {
  const [working, setWorking] = useState(true)
  const workingSwitch = useId()
  const [arrived, setArrived] = useState(0)
  const [atEnd, setAtEnd] = useState(false)
  const conversation = useRef<HTMLDivElement>(null)

  // O botão some com o foco: ele passa para a conversa, onde a leitura continua.
  const goToEnd = () => {
    setAtEnd(true)
    setArrived(0)
    conversation.current?.focus()
  }

  return (
    <div className="grid w-full max-w-md gap-3 text-sm">
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor={workingSwitch} className="flex items-center gap-2">
          <Switch
            id={workingSwitch}
            checked={working}
            onCheckedChange={setWorking}
          />
          Agente trabalhando
        </label>
        <Button
          size="compact"
          variant="outline"
          onClick={() => {
            setArrived(arrived + 1)
            setAtEnd(false)
          }}
        >
          Chegar uma linha
        </Button>
      </div>
      <div className="relative h-36 overflow-hidden rounded-xl bg-surface-recessed">
        <div
          ref={conversation}
          role="log"
          aria-label="Conversa com Mídia paga"
          tabIndex={-1}
          className="h-full p-4 text-muted-foreground outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ring"
        >
          {atEnd
            ? "No fim da conversa: o botão some."
            : "A pessoa subiu para reler o briefing do Kit Natal."}
        </div>
        <ScrollToBottom
          visible={!atEnd}
          working={working}
          newCount={arrived}
          onClick={goToEnd}
        />
      </div>
    </div>
  )
}
