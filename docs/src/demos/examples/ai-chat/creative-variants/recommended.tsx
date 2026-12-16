import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import {
  type CreativeVariation,
  CreativeVariations,
} from "@/components/ui/ai-chat/creative-variations"
import { Button } from "@/components/ui/button"

const nightMask: CreativeVariation[] = [
  {
    id: "reviews",
    label: "A",
    angle: "social proof",
    headline: "4,800 five-star reviews",
    text: "The Lumi Night Mask is the store's top-rated product. Apply before bed and wake up with soft skin.",
    changes: ["4,800 five-star reviews", "is the store's top-rated product"],
  },
  {
    id: "ritual",
    label: "B",
    angle: "ritual",
    headline: "Your 2-minute ritual",
    text: "The Lumi Night Mask goes on after the serum and works while you sleep. Wake up with soft skin.",
    changes: [
      "2-minute ritual",
      "goes on after the serum and works while you sleep",
    ],
  },
  {
    id: "offer",
    label: "C",
    angle: "offer",
    headline: "Buy 1, get 1 free until Friday",
    text: "The Lumi Night Mask, two for the price of one, only until Friday. Apply before bed and wake up with soft skin.",
    changes: [
      "Buy 1, get 1 free until Friday",
      "two for the price of one, only until Friday",
    ],
  },
]

export default function CreativeVariationsRecommended() {
  const [selected, setSelected] = useState<string[]>([])
  const [compare, setCompare] = useState(false)

  const followAdvice = () => {
    setSelected(["reviews", "offer"])
    setCompare(true)
  }

  return (
    <div className="flex w-full max-w-3xl flex-col items-start gap-3">
      <AgentMessage agentName="Paid media" className="w-full">
        <p>
          A and C differ the most: a test between the two shows sooner whether
          social proof or the offer sells better.
        </p>
      </AgentMessage>
      <Button size="compact" variant="outline" onClick={followAdvice}>
        Select A and C
      </Button>
      <CreativeVariations
        className="w-full"
        variations={nightMask}
        selected={selected}
        onSelectedChange={setSelected}
        compare={compare}
        onCompareChange={setCompare}
      />
    </div>
  )
}
