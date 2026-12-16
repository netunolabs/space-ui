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
        title="Instagram disconnected Orbit"
        description="Without access, Community manager can't read or reply to the comments on @lumicosmetics."
        actionLabel="Reconnect"
        dismissLabel={null}
        waitingLabel="Waiting for Instagram…"
        account="@lumicosmetics"
        onAction={reconnect}
      />
      {status !== "connected" && (
        <ConnectAccountBanner actionLabel="Reconnect" onAction={reconnect}>
          Reconnect Instagram so Community manager can reply again
        </ConnectAccountBanner>
      )}
    </div>
  )
}
