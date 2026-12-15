import { IconBrandMeta } from "@tabler/icons-react"
import { useEffect, useState } from "react"

import {
  ConnectAccount,
  ConnectAccountPermissions,
  type ConnectAccountStatus,
} from "@/components/ui/ai-chat/connect-account"
import { WorkRow } from "@/components/ui/ai-chat/work-row"

export default function ConnectAccountDemo() {
  const [status, setStatus] = useState<ConnectAccountStatus>("idle")

  useEffect(() => {
    if (status !== "connecting") return
    const timer = window.setTimeout(() => setStatus("connected"), 1200)
    return () => window.clearTimeout(timer)
  }, [status])

  return (
    <div className="grid w-full max-w-md gap-0.5">
      <ConnectAccount
        platform={{ name: "Meta Ads", icon: IconBrandMeta, brand: "meta" }}
        status={status}
        title="Preciso acessar o Meta Ads para ver suas campanhas"
        description="Com acesso, a Mídia paga vai poder:"
        actionLabel="Conectar Meta Ads"
        waitingLabel="Aguardando o Facebook…"
        account="Lumi Cosméticos"
        announcement="Meta Ads conectado. A Mídia paga voltou ao trabalho."
        dismissedLabel="Seguindo sem o Meta Ads: a Mídia paga vai avisar o que ficou de fora"
        onAction={() => setStatus("connecting")}
        onDismiss={() => setStatus("dismissed")}
      >
        <ConnectAccountPermissions
          items={[
            { label: "Ler métricas e campanhas" },
            { label: "Alterar orçamento, só com sua aprovação" },
          ]}
        />
      </ConnectAccount>
      {status === "connected" && (
        <WorkRow
          icon={IconBrandMeta}
          status="running"
          verb="Lendo"
          object="as campanhas do Meta Ads"
        />
      )}
    </div>
  )
}
