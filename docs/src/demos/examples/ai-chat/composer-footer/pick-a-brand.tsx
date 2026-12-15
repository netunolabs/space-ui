import { useState } from "react"

import {
  type ComposerBrand,
  ComposerFooter,
  type ConnectedAccount,
} from "@/components/ui/ai-chat/composer-footer"

const brands: ComposerBrand[] = [
  {
    id: "horta",
    name: "Horta Viva Orgânicos",
    hue: "aurora",
    accountsLabel: "2 contas",
  },
  {
    id: "pedal",
    name: "Pedal Urbano",
    hue: "nebulosa",
    accountsLabel: "Instagram",
  },
]

const accountsByBrand: Record<string, ConnectedAccount[]> = {
  horta: [
    {
      id: "horta-ig",
      platform: "instagram",
      handle: "@hortavivaorganicos",
      status: "connected",
    },
    { id: "horta-ads", platform: "google", status: "connected" },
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
        agentName="o Social media"
        onOpenBrandGuide={() => setNotice(`Abrindo o guia de ${brand?.name}`)}
        onManageBrands={() => setNotice("Abrindo as configurações de marcas")}
      />
      <p className="px-2.5 text-xs text-muted-foreground" aria-live="polite">
        {notice}
      </p>
    </div>
  )
}
