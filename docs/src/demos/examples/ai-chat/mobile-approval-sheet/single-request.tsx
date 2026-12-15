import { IconBell } from "@tabler/icons-react"
import { useState } from "react"

import {
  MobileApproval,
  type MobileApprovalAction,
  type MobileApprovalStatus,
} from "@/components/ui/ai-chat/mobile-approval"
import { Button } from "@/components/ui/button"

const results: Partial<Record<MobileApprovalStatus, string>> = {
  approved: "O post do Kit Natal sai na sexta às 18:00.",
  rejected: "O post fica na quinta ao meio-dia, como estava.",
}

const pause = (ms: number) =>
  new Promise((resolve) => window.setTimeout(resolve, ms))

export default function MobileApprovalSheetSingleRequest() {
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState<MobileApprovalStatus>("pending")

  const decide = async (action: "approve" | "reject") => {
    await pause(600)
    setStatus(action === "approve" ? "approved" : "rejected")
  }

  const handle = (action: MobileApprovalAction) => {
    if (action === "approve" || action === "reject") return decide(action)
    if (action === "undo") setStatus("pending")
    if (action === "open-conversation" || action === "explain") setOpen(false)
    return undefined
  }

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <IconBell aria-hidden="true" />
        Abrir a notificação
      </Button>
      <MobileApproval
        open={open}
        onOpenChange={setOpen}
        status={status}
        outcome={results[status]}
        agentName="Planejamento"
        agentHue="nebulosa"
        requestedAt="2026-12-16T08:50:00-03:00"
        now="2026-12-16T09:02:00-03:00"
        summary="Planejamento quer mover o post do Kit Natal de quinta ao meio-dia para sexta às 18:00, quando o seu público mais compra."
        details={[
          { label: "Hoje", value: "qui, 17 dez, 12:00" },
          { label: "Proposto", value: "sex, 18 dez, 18:00" },
          { label: "Conta", value: "@lumicosmeticos" },
        ]}
        onAction={handle}
      />
    </>
  )
}
