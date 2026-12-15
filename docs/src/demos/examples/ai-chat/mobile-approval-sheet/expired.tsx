import { useState } from "react"

import { MobileApproval } from "@/components/ui/ai-chat/mobile-approval"
import { Button } from "@/components/ui/button"

export default function MobileApprovalSheetExpired() {
  const [open, setOpen] = useState(false)

  return (
    <div className="grid justify-items-center gap-2 text-center">
      <p className="text-sm text-muted-foreground">
        Notificação de ontem, 9:10 · Mídia paga
      </p>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Ver o pedido
      </Button>
      <MobileApproval
        open={open}
        onOpenChange={setOpen}
        status="expired"
        agentName="Mídia paga"
        agentHue="mare"
        requestedAt="2026-12-15T09:10:00-03:00"
        summary="Mídia paga quer subir o lance máximo do remarketing de R$ 4 para R$ 6."
        outcome="O pedido valia até as 12:00 de ontem. Os lances continuam em R$ 4, e a Mídia paga pergunta de novo na conversa se ainda fizer sentido."
        onAction={(action) => {
          if (action === "open-conversation") setOpen(false)
        }}
      />
    </div>
  )
}
