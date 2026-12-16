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
        title="I need access to Meta Ads to see your campaigns"
        description="With access, Paid media will be able to:"
        actionLabel="Connect Meta Ads"
        waitingLabel="Waiting for Facebook…"
        account="Lumi Cosmetics"
        announcement="Meta Ads connected. Paid media is back to work."
        dismissedLabel="Continuing without Meta Ads: Paid media will tell you what was left out"
        onAction={() => setStatus("connecting")}
        onDismiss={() => setStatus("dismissed")}
      >
        <ConnectAccountPermissions
          items={[
            { label: "Read metrics and campaigns" },
            { label: "Change the budget, only with your approval" },
          ]}
        />
      </ConnectAccount>
      {status === "connected" && (
        <WorkRow
          icon={IconBrandMeta}
          status="running"
          verb="Reading"
          object="the Meta Ads campaigns"
        />
      )}
    </div>
  )
}
