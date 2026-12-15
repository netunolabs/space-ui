import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import {
  type CreativeVariation,
  CreativeVariations,
} from "@/components/ui/ai-chat/creative-variations"
import { Button } from "@/components/ui/button"

const nightMask: CreativeVariation[] = [
  {
    id: "avaliacoes",
    label: "A",
    angle: "prova social",
    headline: "4.800 avaliações com 5 estrelas",
    text: "A Máscara Noturna Lumi é a mais bem avaliada da loja. Aplique antes de dormir e acorde com a pele macia.",
    changes: [
      "4.800 avaliações com 5 estrelas",
      "é a mais bem avaliada da loja",
    ],
  },
  {
    id: "ritual",
    label: "B",
    angle: "ritual",
    headline: "Seu ritual de 2 minutos",
    text: "A Máscara Noturna Lumi entra depois do sérum e age enquanto você dorme. Acorde com a pele macia.",
    changes: [
      "ritual de 2 minutos",
      "entra depois do sérum e age enquanto você dorme",
    ],
  },
  {
    id: "oferta",
    label: "C",
    angle: "oferta",
    headline: "Leve 2, pague 1 até sexta",
    text: "A Máscara Noturna Lumi em dose dupla, só até sexta. Aplique antes de dormir e acorde com a pele macia.",
    changes: ["Leve 2, pague 1 até sexta", "em dose dupla, só até sexta"],
  },
]

export default function CreativeVariationsRecommended() {
  const [selected, setSelected] = useState<string[]>([])
  const [compare, setCompare] = useState(false)

  const followAdvice = () => {
    setSelected(["avaliacoes", "oferta"])
    setCompare(true)
  }

  return (
    <div className="flex w-full max-w-3xl flex-col items-start gap-3">
      <AgentMessage agentName="Mídia paga" className="w-full">
        <p>
          A e C são as que mais mudam entre si: um teste entre as duas mostra
          mais rápido se vende melhor a prova social ou a oferta.
        </p>
      </AgentMessage>
      <Button size="compact" variant="outline" onClick={followAdvice}>
        Selecionar A e C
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
