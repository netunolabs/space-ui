import { useEffect, useState } from "react"

import {
  type CreativeVariation,
  CreativeVariations,
} from "@/components/ui/ai-chat/creative-variations"

const drafts: CreativeVariation[] = [
  {
    id: "toque-seco",
    label: "A",
    angle: "rotina",
    image: {
      src: "/scenery/calm-sea.jpg",
      alt: "Mar calmo sob um céu claro, com um veleiro ao longe",
    },
    headline: "Proteção que não pesa",
    text: "O Protetor Solar Lumi FPS 50 tem toque seco e some na pele em segundos. Para usar todo dia, até nos nublados.",
    cta: "Saiba mais",
  },
  {
    id: "verao",
    label: "B",
    angle: "verão",
    image: {
      src: "/scenery/white-terraces.jpg",
      alt: "Terraços de pedra branca descendo até um lago azul",
    },
    headline: "Seu verão sem marquinha de ardência",
    text: "Resiste a 80 minutos de mar e piscina. Reaplique depois de sair da água e curta a praia sem pressa.",
    cta: "Comprar agora",
  },
  {
    id: "pele-sensivel",
    label: "C",
    angle: "pele sensível",
    image: {
      src: "/scenery/zoroaster-peak.jpg",
      alt: "Pico de rocha avermelhada iluminado pelo sol no Grand Canyon",
    },
    headline: "Feito para a pele sensível",
    text: "Testado em peles sensíveis, sem perfume e com textura leve para usar debaixo da maquiagem.",
    cta: "Comprar agora",
  },
]

export default function CreativeVariationsGenerating() {
  const [arrived, setArrived] = useState(0)

  useEffect(() => {
    if (arrived === drafts.length) return
    const next = window.setTimeout(() => setArrived(arrived + 1), 900)
    return () => window.clearTimeout(next)
  }, [arrived])

  return (
    <CreativeVariations
      className="w-full max-w-3xl"
      variations={drafts.map((draft, index) => ({
        ...draft,
        generating: index >= arrived,
      }))}
      onRedoAll={() => setArrived(0)}
    />
  )
}
