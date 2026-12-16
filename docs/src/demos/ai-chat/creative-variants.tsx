import { useEffect, useRef, useState } from "react"

import { formatCurrency, formatDay } from "@/components/ui/ai-chat/chat-format"
import {
  type CreativeVariation,
  CreativeVariations,
} from "@/components/ui/ai-chat/creative-variations"

const initial: CreativeVariation[] = [
  {
    id: "a",
    label: "A",
    angle: "emotion",
    headline: "A gift that cares",
    text: "The Lumi Holiday Kit brings serum, moisturizer and face mask together in a box ready to give.",
    cta: "Buy now",
  },
  {
    id: "b",
    label: "B",
    angle: "price",
    headline: "Holiday Kit 20% off",
    text: "Serum, moisturizer and face mask for $159.90 until Sunday. Free shipping over $150.",
    cta: "Buy now",
    changes: ["20% off", "$159.90 until Sunday"],
  },
  {
    id: "c",
    label: "C",
    angle: "urgency",
    headline: "Arrives before the holidays",
    text: "Order by December 20 and get it in 2 business days in state capitals. Lumi Holiday Kit, ready to give.",
    cta: "Buy now",
    changes: ["Arrives before the holidays", "in 2 business days"],
  },
]

const firstSentence = (text: string) => text.split(/(?<=\.)\s/)[0]

export default function CreativeVariantsDemo() {
  const [variations, setVariations] = useState(initial)
  const [testIds, setTestIds] = useState<string[]>([])
  const timers = useRef(new Set<number>())
  useEffect(() => {
    const pending = timers.current
    return () => {
      for (const timer of pending) window.clearTimeout(timer)
    }
  }, [])

  const update = (
    ids: string[],
    change: (variation: CreativeVariation) => Partial<CreativeVariation>,
  ) =>
    setVariations((list) =>
      list.map((item) =>
        ids.includes(item.id) ? { ...item, ...change(item) } : item,
      ),
    )

  // The redo all button stays on during generation; the ones already generating are left out.
  const regenerate = (ids: string[], shorter = false) => {
    const idle = variations
      .filter((item) => ids.includes(item.id) && !item.generating)
      .map((item) => item.id)
    if (idle.length === 0) return
    update(idle, () => ({ generating: true }))
    const timer = window.setTimeout(() => {
      timers.current.delete(timer)
      update(idle, (item) => ({
        generating: false,
        text: shorter ? firstSentence(item.text) : item.text,
      }))
    }, 1200)
    timers.current.add(timer)
  }

  const labels = variations
    .filter((item) => testIds.includes(item.id))
    .map((item) => item.label)

  return (
    <CreativeVariations
      className="w-full max-w-3xl"
      variations={variations.map((item) => ({
        ...item,
        inTest: testIds.includes(item.id),
      }))}
      defaultSelected={["a", "b"]}
      onRedo={(variation, redo) =>
        regenerate([variation.id], redo === "shorter")
      }
      onRedoAll={() => regenerate(variations.map((item) => item.id))}
      onHeadlineChange={(variation, headline) =>
        update([variation.id], () => ({ headline }))
      }
      onCreateTest={setTestIds}
      test={
        testIds.length > 0
          ? {
              summary: `A/B test created in Meta Ads: ${labels.join(" and ")}, ${formatCurrency(40, { cents: false })} a day, until ${formatDay("2026-12-17")}.`,
            }
          : undefined
      }
    />
  )
}
