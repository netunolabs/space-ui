import { IconBrandMeta, IconShieldCheck } from "@tabler/icons-react"
import { useEffect, useRef, useState } from "react"

import {
  ConnectAccount,
  ConnectAccountPermissions,
  type ConnectAccountStatus,
  type ConnectPermission,
} from "@/components/ui/ai-chat/connect-account"

const scopes: ConnectPermission[] = [
  {
    label: "Read metrics and campaigns",
    state: "granted",
    note: "already granted",
  },
  { label: "See saved audiences", state: "granted" },
  { label: "Manage ads and budgets", state: "missing", note: "missing" },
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
      title="A Meta Ads permission is missing"
      description="To move budget between the holiday campaigns, Paid media needs:"
      actionLabel="Grant permission"
      actionIcon={IconShieldCheck}
      waitingLabel="Waiting for Facebook…"
      account="Lumi Cosmetics"
      announcement="Permission granted. Paid media can now change budgets."
      dismissedLabel="Without the permission: Paid media will only suggest the budget changes"
      onAction={askForPermission}
      onDismiss={() => setStatus("dismissed")}
    >
      <ConnectAccountPermissions items={scopes} />
    </ConnectAccount>
  )
}
