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
      accounts.success("All accounts are up to date")
      return
    }
    accounts.warning("Access to Meta Ads expires in 3 days", {
      id: "meta-ads-access",
      description:
        "Without it, Paid media can't pause or adjust the campaigns.",
      duration: Number.POSITIVE_INFINITY,
      dismissible: false,
      action: { label: "Renew now", onAction: () => setRenewed(true) },
      cancel: { label: "Remind me tomorrow" },
    })
  }

  return (
    <div className="flex w-full max-w-xl flex-wrap items-center gap-x-3 gap-y-2 rounded-xl bg-background py-2.5 pr-2.5 pl-4 ring-1 ring-border">
      <div className="grid min-w-0 flex-1">
        <p className="truncate text-sm font-medium">Meta Ads</p>
        <p className="truncate text-xs text-muted-foreground">
          Lumi Cosmetics · account 4021
        </p>
      </div>
      {renewed ? (
        <StatusLabel tone="success" mark="dot">
          Access renewed
        </StatusLabel>
      ) : (
        <StatusLabel tone="warning" mark="dot">
          Expires in 3 days
        </StatusLabel>
      )}
      <Button variant="raised" size="compact" onClick={checkAccounts}>
        <IconRefresh aria-hidden="true" />
        Check the accounts
      </Button>
      <QuickNotices toaster={accounts} placement="top-center" />
    </div>
  )
}
