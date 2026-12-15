import { IconBrandMeta, IconShieldCheck } from "@tabler/icons-react"
import { useEffect, useRef, useState } from "react"

import {
  ConnectAccount,
  ConnectAccountPermissions,
  type ConnectAccountStatus,
  type ConnectPermission,
} from "@/components/ui/ai-chat/connect-account"

const scopes: ConnectPermission[] = [
  { label: "Ler métricas e campanhas", state: "granted", note: "já tem" },
  { label: "Ver os públicos salvos", state: "granted" },
  { label: "Gerenciar anúncios e orçamentos", state: "missing", note: "falta" },
]

export default function ConnectAccountMissingPermission() {
  const [status, setStatus] = useState<ConnectAccountStatus>("idle")
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const askForPermission = () => {
    setStatus("connecting")
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setStatus("connected"), 1500)
  }

  return (
    <ConnectAccount
      className="w-full max-w-md"
      platform={{ name: "Meta Ads", icon: IconBrandMeta, brand: "meta" }}
      status={status}
      title="Falta uma permissão no Meta Ads"
      description="Para mover verba entre as campanhas de Natal, a Mídia paga precisa de:"
      actionLabel="Dar permissão"
      actionIcon={IconShieldCheck}
      waitingLabel="Aguardando o Facebook…"
      account="Lumi Cosméticos"
      announcement="Permissão concedida. A Mídia paga já pode mudar orçamentos."
      dismissedLabel="Sem a permissão: a Mídia paga só vai sugerir as mudanças de verba"
      onAction={askForPermission}
      onDismiss={() => setStatus("dismissed")}
    >
      <ConnectAccountPermissions items={scopes} />
    </ConnectAccount>
  )
}
