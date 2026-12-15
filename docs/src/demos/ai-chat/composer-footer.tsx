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
    name: "Lumi Cosméticos",
    hue: "marte",
    accountsLabel: "3 contas",
  },
  {
    id: "bravo",
    name: "Bravo Café",
    hue: "saturno",
    accountsLabel: "2 contas",
  },
  {
    id: "flor",
    name: "Ateliê Flor de Sal",
    hue: "mare",
    initial: "F",
    accountsLabel: "Instagram",
  },
]

const accountsOf: Record<string, ConnectedAccount[]> = {
  lumi: [
    {
      id: "lumi-instagram",
      platform: "instagram",
      handle: "@lumicosmeticos",
      status: "connected",
    },
    {
      id: "lumi-meta",
      platform: "meta",
      handle: "Lumi Cosméticos",
      status: "connected",
    },
    {
      id: "lumi-tiktok",
      platform: "tiktok",
      handle: "@lumicosmeticos",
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
      handle: "Bravo Café",
      status: "connected",
    },
  ],
  flor: [
    {
      id: "flor-instagram",
      platform: "instagram",
      handle: "@atelieflordesal",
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
        label="Mensagem para Mídia paga"
        placeholder="Peça algo à Mídia paga. Use @ para citar campanhas e posts"
      />
      <ComposerFooter
        brands={brands}
        brandId={brand}
        onBrandChange={setBrand}
        accounts={accounts}
        agentName="a Mídia paga"
        onReconnect={(account) =>
          setReconnected((current) => [...current, account.id])
        }
        end={<AutonomyPicker agentName="a Mídia paga" dailyLimit={500} />}
      />
    </div>
  )
}
