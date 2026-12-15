import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { SelectionMenu } from "@/components/ui/ai-chat/selection-menu"

export default function TextSelectionMenuTouch() {
  const [copied, setCopied] = useState("")

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <SelectionMenu touch onCopy={setCopied}>
        <AgentMessage agentName="Revisor de textos">
          <p>
            Troquei “adquira já” por “garanta o seu” e tirei dois emojis. A
            legenda ficou com 132 caracteres, dentro do limite que você pediu.
          </p>
        </AgentMessage>
      </SelectionMenu>
      {copied && (
        <p className="text-xs text-muted-foreground">Copiado: “{copied}”</p>
      )}
    </div>
  )
}
