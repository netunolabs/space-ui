import { useState } from "react"

import {
  type CreativeVariation,
  CreativeVariations,
} from "@/components/ui/ai-chat/creative-variations"

const searchAds: CreativeVariation[] = [
  {
    id: "frete",
    label: "A",
    angle: "frete",
    headline: "Sérum Vitamina C Lumi",
    text: "Frete grátis acima de R$ 150 e entrega em 2 dias úteis. Compre direto da fábrica.",
  },
  {
    id: "resultado",
    label: "B",
    angle: "resultado",
    headline: "Pele mais uniforme em 4 semanas de uso",
    text: "Vitamina C estável a 15%, que não oxida no frasco. Aplique de manhã, antes do protetor.",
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
