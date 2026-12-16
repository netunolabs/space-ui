import { useState } from "react"

import {
  type CreativeVariation,
  CreativeVariations,
} from "@/components/ui/ai-chat/creative-variations"

const searchAds: CreativeVariation[] = [
  {
    id: "shipping",
    label: "A",
    angle: "shipping",
    headline: "Lumi Vitamin C Serum",
    text: "Free shipping over $150 and delivery in 2 business days. Buy direct from the factory.",
  },
  {
    id: "result",
    label: "B",
    angle: "result",
    headline: "More even skin after 4 weeks of use",
    text: "Stable vitamin C at 15%, which doesn't oxidize in the bottle. Apply in the morning, before sunscreen.",
  },
]

export default function CreativeVariationsSearchAdLimits() {
  const [variations, setVariations] = useState(searchAds)

  const rename = (id: string, headline: string) =>
    setVariations((list) =>
      list.map((ad) => (ad.id === id ? { ...ad, headline } : ad)),
    )

  return (
    <CreativeVariations
      className="w-full max-w-2xl"
      variations={variations}
      headlineLimit={30}
      textLimit={90}
      onHeadlineChange={(ad, headline) => rename(ad.id, headline)}
    />
  )
}
