import { useState } from "react"

import {
  CreditsMeter,
  type CreditUsage,
} from "@/components/ui/ai-chat/credits-meter"

const usage: CreditUsage[] = [
  { id: "videos", label: "Vídeos curtos", unit: "vídeo", used: 29, total: 30 },
  { id: "images", label: "Imagens", unit: "imagem", used: 41, total: 150 },
]

export default function CreditMeterNoBillingRights() {
  const [open, setOpen] = useState(false)
  const [requested, setRequested] = useState(false)

  return (
    <div className="flex w-full max-w-md items-center justify-end gap-2">
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {requested ? "Pedido enviado para quem administra a conta" : ""}
      </p>
      <CreditsMeter
        usage={usage}
        renewsOn="2026-12-20"
        canManageBilling={false}
        open={open}
        onOpenChange={setOpen}
        onRequestUpgrade={() => {
          setRequested(true)
          setOpen(false)
        }}
      />
    </div>
  )
}
