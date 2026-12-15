import { IconKey } from "@tabler/icons-react"
import { useState } from "react"

import {
  ConnectAccount,
  type ConnectAccountStatus,
  ConnectAccountToken,
} from "@/components/ui/ai-chat/connect-account"

const checkToken = (token: string) =>
  new Promise<boolean>((resolve) => {
    window.setTimeout(
      () => resolve(/^rd_[a-z0-9]{16,}$/i.test(token.trim())),
      900,
    )
  })

export default function ConnectAccountApiToken() {
  const [token, setToken] = useState("")
  const [status, setStatus] = useState<ConnectAccountStatus>("idle")
  const [problem, setProblem] = useState<string>()
  const empty = token.trim() === ""

  const save = async () => {
    setStatus("connecting")
    try {
      const valid = await checkToken(token)
      setProblem(
        valid
          ? undefined
          : "O RD Station recusou esse token. Confira se ele foi copiado inteiro.",
      )
      setStatus(valid ? "connected" : "idle")
    } catch {
      setProblem("Não deu para falar com o RD Station. Tente de novo.")
      setStatus("idle")
    }
  }

  return (
    <ConnectAccount
      className="w-full max-w-md"
      platform={{ name: "RD Station", icon: IconKey }}
      status={status}
      title="Cole o token da API do RD Station"
      description={
        empty
          ? "Cole o token para salvar. A Exportação de dados manda os leads do Natal por ele."
          : (problem ??
            "A Exportação de dados manda os leads do Natal por ele. A Órbita guarda o token cifrado.")
      }
      actionLabel="Salvar token"
      actionDisabled={empty}
      waitingLabel="Conferindo com o RD Station…"
      account="Lumi Cosméticos"
      onAction={() => void save()}
      onDismiss={() => setStatus("dismissed")}
    >
      <ConnectAccountToken
        label="Token da API"
        value={token}
        onValueChange={(next) => {
          setToken(next)
          setProblem(undefined)
        }}
      />
    </ConnectAccount>
  )
}
