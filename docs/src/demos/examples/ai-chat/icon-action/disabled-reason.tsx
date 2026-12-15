import { IconRefresh } from "@tabler/icons-react"
import { useEffect, useState } from "react"

import { CopyAction, IconAction } from "@/components/ui/ai-chat/icon-action"

const hours = "12h, 18h, 19h, 20h e 21h"

export default function IconActionDisabledReason() {
  const [writing, setWriting] = useState(false)
  const reply = `Os melhores horários para os Reels do Kit Natal são ${hours}.`

  useEffect(() => {
    if (!writing) return
    const done = window.setTimeout(() => setWriting(false), 2500)
    return () => window.clearTimeout(done)
  }, [writing])

  return (
    <div className="grid w-full max-w-md gap-1 text-sm">
      <p aria-busy={writing} className={writing ? "text-muted-foreground" : ""}>
        {writing ? "Escrevendo outra resposta…" : reply}
      </p>
      <div className="flex items-center gap-0.5">
        <CopyAction
          size="xs"
          text={reply}
          disabledReason={writing ? "Espere o agente terminar" : undefined}
        />
        <IconAction
          size="xs"
          label="Tentar de novo"
          icon={IconRefresh}
          disabledReason={writing ? "Espere o agente terminar" : undefined}
          onClick={() => setWriting(true)}
        />
      </div>
    </div>
  )
}
