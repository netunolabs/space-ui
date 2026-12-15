import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import {
  CitationList,
  CitationMarker,
  type CitationSource,
  Citations,
} from "@/components/ui/ai-chat/citations"

const research: CitationSource[] = [
  {
    site: "mercado.example.com",
    title: "Como o brasileiro comprou no Natal de 2025",
    date: "2026-01-14",
    href: "https://mercado.example.com/natal-2025",
    offline: true,
    readAt: "2026-11-28",
    excerpt: (
      <>
        <mark>Metade das compras de Natal começou numa rede social</mark>, quase
        sempre num vídeo curto.
      </>
    ),
  },
  {
    site: "pesquisa.example.com",
    title: "O que pesa na decisão de compra on-line",
    date: "2026-10-02",
    href: "https://pesquisa.example.com/",
    excerpt: (
      <>
        Para 64% das pessoas, <mark>o frete grátis é o fator decisivo</mark> na
        compra de presentes.
      </>
    ),
  },
]

export default function SourceCitationsOfflineSource() {
  return (
    <Citations sources={research}>
      <AgentMessage
        agentName="Pesquisa de pauta"
        className="w-full max-w-xl"
        sources={<CitationList defaultOpen className="m-0" />}
      >
        <p>
          Metade das compras de Natal do ano passado começou numa rede social
          <CitationMarker number={1} />, e o frete grátis ainda é o que mais
          pesa na decisão
          <CitationMarker number={2} />.
        </p>
      </AgentMessage>
    </Citations>
  )
}
