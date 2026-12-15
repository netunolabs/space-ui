import { IconBrandInstagram } from "@tabler/icons-react"
import { useEffect, useState } from "react"

import {
  ConnectAccount,
  ConnectAccountBanner,
  type ConnectAccountStatus,
  type ConnectPlatform,
} from "@/components/ui/ai-chat/connect-account"

const instagram: ConnectPlatform = {
  name: "Instagram",
  icon: IconBrandInstagram,
  brand: "instagram",
}

export default function ConnectAccountBlockingBanner() {
  const [status, setStatus] = useState<ConnectAccountStatus>("idle")
  const reconnect = () =>
    setStatus((current) => (current === "idle" ? "connecting" : current))

  useEffect(() => {
    if (status !== "connecting") return
    const login = window.setTimeout(() => setStatus("connected"), 1000)
    return () => window.clearTimeout(login)
  }, [status])

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <ConnectAccount
        platform={instagram}
        status={status}
        title="O Instagram desconectou a Netuno"
        description="Sem o acesso, o Community manager não lê nem responde os comentários de @lumicosmeticos."
        actionLabel="Reconectar"
        dismissLabel={null}
        waitingLabel="Aguardando o Instagram…"
        account="@lumicosmeticos"
        onAction={reconnect}
      />
      {status !== "connected" && (
        <ConnectAccountBanner actionLabel="Reconectar" onAction={reconnect}>
          Reconecte o Instagram para o Community manager voltar a responder
        </ConnectAccountBanner>
      )}
    </div>
  )
}
