import {
  IconCalendarPlus,
  IconChartBar,
  IconListSearch,
  IconMessageCircle,
  IconPencil,
} from "@tabler/icons-react"

import { NextStepSuggestions } from "@/components/ui/ai-chat/next-step-suggestions"
import { AdsResult } from "./ads-result"
import { CommentsResult } from "./comments-result"
import { PostResult } from "./post-result"
import type { ResultProps, Scenario } from "./threads"
import { WeekResult } from "./week-result"

export const post: Scenario = {
  match: /post|foto|legenda|r[ée]veillon/i,
  steps: [
    {
      icon: IconMessageCircle,
      verb: { running: "Lendo", done: "Leu" },
      object: "48 comentários de dezembro",
      ms: 1300,
    },
    {
      icon: IconChartBar,
      verb: { running: "Comparando", done: "Comparou" },
      object: "os 12 últimos posts",
      ms: 1100,
    },
    {
      icon: IconPencil,
      verb: { running: "Escrevendo", done: "Escreveu" },
      object: "a legenda",
      ms: 1100,
    },
  ],
  reply:
    "Quem comenta quer saber se a festa é no deque. Fiz quatro fotos com a vista de lá. Escolha as que entram no post:",
  resultMs: 3400,
  Result: PostResult,
}

export const week: Scenario = {
  match: /calend[áa]rio|semana/i,
  steps: [
    {
      icon: IconListSearch,
      verb: { running: "Conferindo", done: "Conferiu" },
      object: "os horários com mais gente online",
      ms: 1000,
    },
    {
      icon: IconCalendarPlus,
      verb: { running: "Montando", done: "Montou" },
      object: "6 posts de 28 dez a 3 jan",
      ms: 1100,
    },
  ],
  reply:
    "Pronto: seis posts, sempre no horário em que seus seguidores mais abrem o app. Arraste para mudar o dia.",
  Result: WeekResult,
}

export const ads: Scenario = {
  match: /an[úu]ncio|campanha|semana|verba|meta/i,
  steps: [
    {
      icon: IconListSearch,
      verb: { running: "Consultando", done: "Consultou" },
      object: "3 campanhas no Meta Ads",
      ms: 1300,
    },
    {
      icon: IconChartBar,
      verb: { running: "Comparando", done: "Comparou" },
      object: "com a semana anterior",
      ms: 1000,
    },
  ],
  reply:
    "A semana rendeu mais com quase a mesma verba: 18 reservas a mais e um custo por reserva 25% menor.",
  Result: AdsResult,
}

export const comments: Scenario = {
  match: /coment|respond|elogio/i,
  steps: [
    {
      icon: IconMessageCircle,
      verb: { running: "Lendo", done: "Leu" },
      object: "3 comentários novos",
      ms: 1200,
    },
    {
      icon: IconPencil,
      verb: { running: "Escrevendo", done: "Escreveu" },
      object: "uma resposta para cada um",
      ms: 1200,
    },
  ],
  reply: "As respostas estão prontas. Nada é publicado antes do seu ok:",
  Result: CommentsResult,
}

export function fallbackFor(prompts: string[]): Scenario {
  return {
    match: /./,
    steps: [
      {
        icon: IconListSearch,
        verb: { running: "Procurando", done: "Procurou" },
        object: "uma resposta pronta",
        ms: 900,
      },
    ],
    reply:
      "Esta é uma demonstração, com respostas prontas e sem um modelo por trás. Estes pedidos mostram o chat inteiro:",
    Result: ({ onSend }: ResultProps) => (
      <NextStepSuggestions
        suggestions={prompts}
        onSelect={(text) => onSend(text)}
      />
    ),
  }
}
