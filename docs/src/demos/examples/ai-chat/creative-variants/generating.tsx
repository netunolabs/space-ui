import { useEffect, useState } from "react"

import {
  type CreativeVariation,
  CreativeVariations,
} from "@/components/ui/ai-chat/creative-variations"

const drafts: CreativeVariation[] = [
  {
    id: "dry-touch",
    label: "A",
    angle: "routine",
    image: {
      src: "/scenery/calm-sea.jpg",
      alt: "Calm sea under a clear sky, with a sailboat in the distance",
    },
    headline: "Protection that feels light",
    text: "Lumi SPF 50 Sunscreen has a dry touch and disappears into the skin in seconds. For every day, even the cloudy ones.",
    cta: "Learn more",
  },
  {
    id: "summer",
    label: "B",
    angle: "summer",
    image: {
      src: "/scenery/white-terraces.jpg",
      alt: "White stone terraces stepping down to a blue lake",
    },
    headline: "Your summer without the sunburn sting",
    text: "Withstands 80 minutes of sea and pool. Reapply after you leave the water and enjoy the beach in no hurry.",
    cta: "Buy now",
  },
  {
    id: "sensitive-skin",
    label: "C",
    angle: "sensitive skin",
    image: {
      src: "/scenery/zoroaster-peak.jpg",
      alt: "Reddish rock peak lit by the sun in the Grand Canyon",
    },
    headline: "Made for sensitive skin",
    text: "Tested on sensitive skin, fragrance-free and with a light texture to wear under makeup.",
    cta: "Buy now",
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
