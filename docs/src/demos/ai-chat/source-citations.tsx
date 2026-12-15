import { IconBrandGoogle, IconBrandInstagram } from "@tabler/icons-react"

import {
  AgentMessage,
  AgentMessageActions,
} from "@/components/ui/ai-chat/agent-message"
import {
  CitationList,
  CitationMarker,
  type CitationSource,
  Citations,
} from "@/components/ui/ai-chat/citations"

const sources: CitationSource[] = [
  {
    site: "trends.google.com",
    title: "Buscas por kit presente skincare",
    date: "2026-12-08",
    href: "https://trends.google.com/",
    icon: IconBrandGoogle,
    excerpt: (
      <>
        Interesse de busca por <mark>kit presente skincare</mark> no Brasil nos
        últimos 7 dias, com alta de 340% sobre a semana anterior.
      </>
    ),
  },
  {
    kind: "social",
    site: "@belezaemcasa",
    origin: "Instagram · @belezaemcasa",
    title: "Unboxing do kit de Natal",
    metric: "1,2 mi visualizações",
    date: "2026-12-05",
    href: "https://www.instagram.com/belezaemcasa/",
    icon: IconBrandInstagram,
    openLabel: "Abrir no Instagram",
    excerpt: (
      <>
        Reels de 24 s abrindo um kit de skincare.{" "}
        <mark>Passou de 1,2 mi de visualizações</mark> em 3 dias.
      </>
    ),
  },
  {
    kind: "internal",
    site: "Meta Ads",
    origin: "Meta Ads · Campanha Natal 2026",
    title: "CTR de 2,4%, com média da conta em 1,8%",
    summary: "Campanha Natal 2026 · CTR e cliques",
    date: "2026-12-03",
    excerpt: (
      <>
        CTR do link nos últimos 7 dias: <mark>2,4%</mark>, com 1.284 cliques e
        53,5 mil impressões.
      </>
    ),
  },
]

const answer =
  "Buscas por “kit presente skincare” subiram 340% na última semana [1]. Um Reels de unboxing de kit de Natal passou de 1,2 mi de visualizações [2], e o CTR da sua campanha Natal 2026 está em 2,4%, acima da média da conta [3]."

export default function SourceCitationsDemo() {
  return (
    <Citations sources={sources}>
      <AgentMessage
        agentName="Pesquisa de pauta"
        className="w-full max-w-xl"
        sources={<CitationList className="m-0" />}
        actions={
          <AgentMessageActions
            reveal="always"
            text={answer}
            time="2026-12-10T14:32:00-03:00"
          />
        }
      >
        <p>
          Buscas por “kit presente skincare” subiram 340% na última semana
          <CitationMarker number={1} />. Um Reels de unboxing de kit de Natal
          passou de 1,2 mi de visualizações
          <CitationMarker number={2} />, e o CTR da sua campanha Natal 2026 está
          em 2,4%, acima da média da conta
          <CitationMarker number={3} />.
        </p>
      </AgentMessage>
    </Citations>
  )
}
