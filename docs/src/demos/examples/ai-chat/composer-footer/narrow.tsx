import { useState } from "react"

import { AutonomyPicker } from "@/components/ui/ai-chat/autonomy-picker"
import {
  type ComposerBrand,
  ComposerFooter,
  type ConnectedAccount,
} from "@/components/ui/ai-chat/composer-footer"

const brands: ComposerBrand[] = [
  {
    id: "wheat",
    name: "Wheat & Honey Bakery",
    shortName: "Wheat & Honey",
    hue: "saturn",
    initial: "T",
  },
]

const initialAccounts: ConnectedAccount[] = [
  {
    id: "wheat-instagram",
    platform: "instagram",
    handle: "@wheatandhoneybakery",
    status: "connected",
  },
  {
    id: "wheat-facebook",
    platform: "facebook",
    handle: "Wheat & Honey Bakery",
    status: "broken",
    since: "2026-12-12T07:30:00-03:00",
    note: "Without it, Facebook posts stay stuck in the queue.",
  },
]

export default function ComposerFooterNarrow() {
  const [accounts, setAccounts] = useState(initialAccounts)

  const reconnect = (account: ConnectedAccount) =>
    setAccounts((current) =>
      current.map((item) =>
        item.id === account.id ? { ...item, status: "connected" } : item,
      ),
    )

  return (
    <div className="w-80 rounded-xl bg-surface-recessed py-2">
      <ComposerFooter
        brands={brands}
        defaultBrandId="wheat"
        accounts={accounts}
        onReconnect={reconnect}
        end={<AutonomyPicker agentName="Community manager" />}
      />
    </div>
  )
}
