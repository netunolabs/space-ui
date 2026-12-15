import { useState } from "react"

import { AutonomyPicker } from "@/components/ui/ai-chat/autonomy-picker"
import {
  type ComposerBrand,
  ComposerFooter,
  type ConnectedAccount,
} from "@/components/ui/ai-chat/composer-footer"

const brands: ComposerBrand[] = [
  {
    id: "trigo",
    name: "Padaria Trigo & Mel",
    shortName: "Trigo & Mel",
    hue: "saturno",
    initial: "T",
  },
]

const initialAccounts: ConnectedAccount[] = [
  {
    id: "trigo-instagram",
    platform: "instagram",
    handle: "@padariatrigoemel",
    status: "connected",
  },
  {
    id: "trigo-facebook",
    platform: "facebook",
    handle: "Padaria Trigo & Mel",
    status: "broken",
    since: "2026-12-12T07:30:00-03:00",
    note: "Sem ela, os posts do Facebook ficam parados na fila.",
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
        defaultBrandId="trigo"
        accounts={accounts}
        onReconnect={reconnect}
        end={<AutonomyPicker agentName="o Community manager" />}
      />
    </div>
  )
}
