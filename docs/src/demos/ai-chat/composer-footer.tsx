import { useState } from "react"

import { AutonomyPicker } from "@/components/ui/ai-chat/autonomy-picker"
import { Composer } from "@/components/ui/ai-chat/composer"
import {
  type ComposerBrand,
  ComposerFooter,
  type ConnectedAccount,
} from "@/components/ui/ai-chat/composer-footer"

const brands: ComposerBrand[] = [
  {
    id: "lumi",
    name: "Lumi Cosmetics",
    hue: "mars",
    accountsLabel: "3 accounts",
  },
  {
    id: "bravo",
    name: "Bravo Coffee",
    hue: "saturn",
    accountsLabel: "2 accounts",
  },
  {
    id: "salt",
    name: "Sea Salt Studio",
    hue: "tide",
    initial: "F",
    accountsLabel: "Instagram",
  },
]

const accountsOf: Record<string, ConnectedAccount[]> = {
  lumi: [
    {
      id: "lumi-instagram",
      platform: "instagram",
      handle: "@lumicosmetics",
      status: "connected",
    },
    {
      id: "lumi-meta",
      platform: "meta",
      handle: "Lumi Cosmetics",
      status: "connected",
    },
    {
      id: "lumi-tiktok",
      platform: "tiktok",
      handle: "@lumicosmetics",
      status: "expired",
      since: "2026-12-08T09:00:00-03:00",
    },
  ],
  bravo: [
    {
      id: "bravo-instagram",
      platform: "instagram",
      handle: "@bravocafe",
      status: "connected",
    },
    {
      id: "bravo-meta",
      platform: "meta",
      handle: "Bravo Coffee",
      status: "connected",
    },
  ],
  salt: [
    {
      id: "salt-instagram",
      platform: "instagram",
      handle: "@seasaltstudio",
      status: "connected",
    },
  ],
}

export default function ComposerFooterDemo() {
  const [brand, setBrand] = useState("lumi")
  const [reconnected, setReconnected] = useState<string[]>([])
  const accounts = (accountsOf[brand] ?? []).map((account) =>
    reconnected.includes(account.id)
      ? { ...account, status: "connected" as const }
      : account,
  )

  return (
    <div className="w-full max-w-2xl pt-12">
      <Composer
        label="Message to Paid media"
        placeholder="Ask Paid media for something. Use @ to mention campaigns and posts"
      />
      <ComposerFooter
        brands={brands}
        brandId={brand}
        onBrandChange={setBrand}
        accounts={accounts}
        agentName="Paid media"
        onReconnect={(account) =>
          setReconnected((current) => [...current, account.id])
        }
        end={<AutonomyPicker agentName="Paid media" dailyLimit={500} />}
      />
    </div>
  )
}
