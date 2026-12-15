import {
  IconBrandTiktok,
  IconMessageCircle,
  IconSearch,
  IconSun,
  IconTrendingUp,
  IconUsers,
} from "@tabler/icons-react"
import { useState } from "react"

import {
  type ContentIdea,
  ContentIdeas,
} from "@/components/ui/ai-chat/content-ideas"

const topics: ContentIdea[] = [
  {
    id: "ultima-hora",
    title: "Presentes de última hora",
    reason:
      "Buscas por “presente de última hora” sobem toda semana antes do Natal, e a Lumi entrega em 2 dias úteis.",
    evidence: [
      { icon: IconTrendingUp, label: "buscas +340% em 7 dias", source: 1 },
      { icon: IconUsers, label: "12 concorrentes postaram", source: 2 },
    ],
    fit: "high",
    saved: false,
    discarded: false,
  },
  {
    id: "amigo-secreto",
    title: "Amigo secreto até R$ 100",
    reason:
      "O Kit Natal Mini custa R$ 89,90 e cabe no limite mais comum dos amigos secretos.",
    evidence: [
      { icon: IconSearch, label: "“amigo secreto até 100” +120%", source: 1 },
      { icon: IconMessageCircle, label: "38 perguntas no direct", source: 2 },
    ],
    fit: "high",
    saved: true,
    discarded: false,
  },
  {
    id: "skincare-calor",
    title: "Ritual de skincare para o calor",
    reason:
      "Dezembro com 34 °C em São Paulo: a rotina leve vira assunto e o hidratante sem óleo aparece.",
    evidence: [
      { icon: IconSun, label: "onda de calor até dom, 20", source: 1 },
      { icon: IconTrendingUp, label: "“skincare verão” +85%", source: 2 },
    ],
    fit: "medium",
    saved: false,
    discarded: false,
  },
  {
    id: "grwm-reveillon",
    title: "Get ready with me de Réveillon",
    reason:
      "Vídeos de preparação para a virada crescem no TikTok, mas o pico já passou.",
    evidence: [
      { icon: IconBrandTiktok, label: "4,1 mi de views na tag", source: 1 },
    ],
    fit: "medium",
    cooling: "Em queda desde ontem: buscas caíram 28%",
    saved: false,
    discarded: false,
  },
  {
    id: "embalagem",
    title: "Embalagem de presente sustentável",
    fit: "low",
    saved: false,
    discarded: true,
  },
]

export default function SuggestedTopicsDemo() {
  const [ideas, setIdeas] = useState(topics)

  const update = (id: string, change: Partial<ContentIdea>) =>
    setIdeas((list) =>
      list.map((idea) => (idea.id === id ? { ...idea, ...change } : idea)),
    )

  return (
    <ContentIdeas
      className="w-full max-w-2xl"
      ideas={ideas}
      onCreatePost={(idea) => update(idea.id, { postRequested: true })}
      onSavedChange={(idea, saved) => update(idea.id, { saved })}
      onDiscardedChange={(idea, discarded) => update(idea.id, { discarded })}
    />
  )
}
