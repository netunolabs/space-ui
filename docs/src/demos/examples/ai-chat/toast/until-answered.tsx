import { IconRefresh } from "@tabler/icons-react"
import { useState } from "react"

import {
  createNotices,
  QuickNotices,
} from "@/components/ui/ai-chat/quick-notices"
import { StatusLabel } from "@/components/ui/ai-chat/status-label"
import { Button } from "@/components/ui/button"

const accounts = createNotices()

export default function ToastUntilAnswered() {
  const [renewed, setRenewed] = useState(false)

  const checkAccounts = () => {
    if (renewed) {
      accounts.success("Todas as contas estão em dia")
      return
    }
    accounts.warning("O acesso ao Meta Ads expira em 3 dias", {
      id: "meta-ads-access",
      description:
        "Sem ele, a Mídia paga não consegue pausar nem ajustar as campanhas.",
      duration: Number.POSITIVE_INFINITY,
      dismissible: false,
      action: { label: "Renovar agora", onAction: () => setRenewed(true) },
      cancel: { label: "Lembrar amanhã" },
    })
  }

  return (
    <div className="flex w-full max-w-xl flex-wrap items-center gap-x-3 gap-y-2 rounded-xl bg-background py-2.5 pr-2.5 pl-4 ring-1 ring-border">
      <div className="grid min-w-0 flex-1">
        <p className="truncate text-sm font-medium">Meta Ads</p>
        <p className="truncate text-xs text-muted-foreground">
          Lumi Cosméticos · conta 4021
        </p>
      </div>
      {renewed ? (
        <StatusLabel tone="success" mark="dot">
          Acesso renovado
        </StatusLabel>
      ) : (
        <StatusLabel tone="warning" mark="dot">
          Expira em 3 dias
        </StatusLabel>
      )}
      <Button variant="raised" size="compact" onClick={checkAccounts}>
        <IconRefresh aria-hidden="true" />
        Conferir as contas
      </Button>
      <QuickNotices toaster={accounts} placement="top-center" />
    </div>
  )
}
