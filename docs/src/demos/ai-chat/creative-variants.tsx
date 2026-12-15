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
    angle: "emoção",
    headline: "Presente que cuida",
    text: "O Kit Natal Lumi reúne sérum, hidratante e máscara facial numa caixa pronta para presentear.",
    cta: "Comprar agora",
  },
  {
    id: "b",
    label: "B",
    angle: "preço",
    headline: "Kit Natal com 20% off",
    text: "Sérum, hidratante e máscara facial por R$ 159,90 até domingo. Frete grátis acima de R$ 150.",
    cta: "Comprar agora",
    changes: ["20% off", "R$ 159,90 até domingo"],
  },
  {
    id: "c",
    label: "C",
    angle: "urgência",
    headline: "Chega antes do Natal",
    text: "Peça até 20 de dezembro e receba em 2 dias úteis nas capitais. Kit Natal Lumi, pronto para presentear.",
    cta: "Comprar agora",
    changes: ["Chega antes do Natal", "em 2 dias úteis"],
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

  // O botão de refazer todas segue ligado durante a geração; quem já gera fica de fora.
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
              summary: `Teste A/B criado no Meta Ads: ${labels.join(" e ")}, ${formatCurrency(40, { cents: false })} por dia, até ${formatDay("2026-12-17")}.`,
            }
          : undefined
      }
    />
  )
}
