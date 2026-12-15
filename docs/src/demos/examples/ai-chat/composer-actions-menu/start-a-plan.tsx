import { useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import { ComposerMenu } from "@/components/ui/ai-chat/composer-menu"

export default function ComposerMenuStartAPlan() {
  const [request, setRequest] = useState(
    "/briefing Campanha de Ano Novo para quem comprou no Natal",
  )

  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <Composer
        label="Mensagem para Estratégia"
        shortcut={null}
        placeholder="Descreva a campanha"
        value={request}
        onValueChange={setRequest}
        start={<ComposerMenu actions={["mention", "briefing", "plan"]} />}
      />
      <p className="px-1 text-xs text-muted-foreground">
        O agente recebe: <code className="text-foreground">{request}</code>
      </p>
    </div>
  )
}
