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
          : "RD Station rejected this token. Check that it was copied in full.",
      )
      setStatus(valid ? "connected" : "idle")
    } catch {
      setProblem("Couldn't reach RD Station. Try again.")
      setStatus("idle")
    }
  }

  return (
    <ConnectAccount
      className="w-full max-w-md"
      platform={{ name: "RD Station", icon: IconKey }}
      status={status}
      title="Paste the RD Station API token"
      description={
        empty
          ? "Paste the token to save. Data export uses it to send the holiday leads."
          : (problem ??
            "Data export uses it to send the holiday leads. Orbit stores the token encrypted.")
      }
      actionLabel="Save token"
      actionDisabled={empty}
      waitingLabel="Checking with RD Station…"
      account="Lumi Cosmetics"
      onAction={() => void save()}
      onDismiss={() => setStatus("dismissed")}
    >
      <ConnectAccountToken
        label="API token"
        value={token}
        onValueChange={(next) => {
          setToken(next)
          setProblem(undefined)
        }}
      />
    </ConnectAccount>
  )
}
