import { useEffect, useRef, useState } from "react"

import {
  AgentMessage,
  AgentMessageActions,
} from "@/components/ui/ai-chat/agent-message"
import { NextStepSuggestions } from "@/components/ui/ai-chat/next-step-suggestions"
import { UserMessage } from "@/components/ui/ai-chat/user-message"

const done =
  "Pronto: as 3 legendas estão no rascunho do carrossel, e a capa já está no tamanho do feed."

const suggestions = [
  "Gerar 3 variações da imagem",
  "Agendar para sexta às 18h",
  "Ver o resultado por público",
]

export default function NextStepSuggestionsDemo() {
  const [open, setOpen] = useState(true)
  const [sent, setSent] = useState<string | null>(null)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const send = (text: string) =>
    new Promise<void>((resolve) => {
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => {
        setSent(text)
        setOpen(false)
        resolve()
      }, 700)
    })

  return (
    <div className="flex w-full max-w-xl flex-col">
      <AgentMessage
        agentName="Community manager"
        actions={
          <AgentMessageActions
            reveal="always"
            text={done}
            time="2026-12-10T14:32:00-03:00"
          />
        }
      >
        <p>{done}</p>
      </AgentMessage>
      <NextStepSuggestions
        suggestions={suggestions}
        open={open}
        onOpenChange={setOpen}
        onSelect={(text, { edit }) => (edit ? undefined : send(text))}
      />
      {sent && <UserMessage className="mt-5" text={sent} />}
    </div>
  )
}
