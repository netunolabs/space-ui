import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { SelectionMenu } from "@/components/ui/ai-chat/selection-menu"
import { Textarea } from "@/components/ui/textarea"

const quote = (text: string) => `> ${text}\n\n`

export default function TextSelectionMenuDemo() {
  const [draft, setDraft] = useState("")

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <SelectionMenu
        onQuote={(text) => setDraft((current) => quote(text) + current)}
        onAdjust={(text) =>
          setDraft((current) => `${quote(text)}Ajuste este trecho: ${current}`)
        }
      >
        <AgentMessage agentName="Community manager">
          <p>
            Para o Kit Natal, destaquei a entrega em até 2 dias úteis nas
            capitais e o frete grátis acima de R$ 150,00 até 20 de dezembro. O
            brinde vale para as primeiras 500 compras.
          </p>
        </AgentMessage>
      </SelectionMenu>
      <Textarea
        aria-label="Mensagem para o Community manager"
        placeholder="Escreva para o Community manager"
        rows={3}
        value={draft}
        onValueChange={setDraft}
      />
    </div>
  )
}
