import { useState } from "react"

import {
  type ComposerBrand,
  ComposerFooter,
  type ConnectedAccount,
} from "@/components/ui/ai-chat/composer-footer"

const brands: ComposerBrand[] = [
  {
    id: "garden",
    name: "Green Garden Organics",
    hue: "aurora",
    accountsLabel: "2 accounts",
  },
  {
    id: "pedal",
    name: "Urban Pedal",
    hue: "nebula",
    accountsLabel: "Instagram",
  },
]

const accountsByBrand: Record<string, ConnectedAccount[]> = {
  garden: [
    {
      id: "garden-ig",
      platform: "instagram",
      handle: "@greengardenorganics",
      status: "connected",
    },
    { id: "garden-ads", platform: "google", status: "connected" },
  ],
  pedal: [
    {
      id: "pedal-ig",
      platform: "instagram",
      handle: "@pedalurbano",
      status: "connected",
    },
  ],
}

export default function ComposerFooterPickABrand() {
  const [brandId, setBrandId] = useState<string | null>(null)
  const [notice, setNotice] = useState("")
  const brand = brands.find((item) => item.id === brandId)

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <ComposerFooter
        brands={brands}
        brandId={brandId}
        onBrandChange={setBrandId}
        accounts={brandId ? accountsByBrand[brandId] : []}
        agentName="Social media"
        onOpenBrandGuide={() =>
          setNotice(`Opening the guide for ${brand?.name}`)
        }
        onManageBrands={() => setNotice("Opening the brand settings")}
      />
      <p className="px-2.5 text-xs text-muted-foreground" aria-live="polite">
        {notice}
      </p>
    </div>
  )
}
