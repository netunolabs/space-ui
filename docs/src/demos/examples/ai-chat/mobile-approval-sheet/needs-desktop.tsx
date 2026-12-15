import { IconDeviceMobile } from "@tabler/icons-react"
import { useState } from "react"

import {
  MobileApproval,
  type MobileApprovalAction,
} from "@/components/ui/ai-chat/mobile-approval"
import { Button } from "@/components/ui/button"

const replies: Partial<Record<MobileApprovalAction, string>> = {
  "open-desktop":
    "Combinado: o pedido abre quando você entrar pelo computador.",
  "show-summary": "Abrindo o resumo das 8 trocas na conversa…",
}

export default function MobileApprovalSheetNeedsDesktop() {
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState("")

  const handle = (action: MobileApprovalAction) => {
    const reply = replies[action]
    if (!reply) return
    setNote(reply)
    setOpen(false)
  }

  return (
    <div className="grid justify-items-center gap-2 text-center">
      <Button variant="outline" onClick={() => setOpen(true)}>
        <IconDeviceMobile aria-hidden="true" />
        Abrir o pedido no celular
      </Button>
      <p role="status" className="min-h-5 text-sm text-muted-foreground">
        {note}
      </p>
      <MobileApproval
        agentName="Estúdio de criativos"
        agentHue="marte"
        requestedAt="2026-12-16T10:15:00-03:00"
        now="2026-12-16T10:20:00-03:00"
        summary="Estúdio de criativos quer trocar os 8 criativos da campanha Verão 2027 por versões novas."
        status="needs-desktop"
        outcome="São 8 imagens para comparar com as atuais, lado a lado. No celular dá para ver o resumo, mas não decidir."
        open={open}
        onOpenChange={setOpen}
        onAction={handle}
      />
    </div>
  )
}
