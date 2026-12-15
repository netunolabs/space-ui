import { StepsSummary } from "@/components/ui/ai-chat/steps-summary"
import { WebSearch } from "@/components/ui/ai-chat/web-search"

const queries = [
  "kit skincare presente corporativo",
  "brinde de fim de ano para clientes",
]

const pages = [
  "https://marketing.example.com/marketing/brindes-fim-de-ano",
  "https://negocios.example.com/negocios/presentes-corporativos-2026",
  "https://financas.example.com/consumo/kits-de-beleza-empresas",
]

export default function WebSearchInASummary() {
  return (
    <StepsSummary
      className="w-full max-w-xl"
      segments={[
        { verb: "Pesquisou", object: `${queries.length} termos` },
        { verb: "Abriu", object: `${pages.length} páginas` },
      ]}
    >
      {queries.map((query) => (
        <WebSearch key={query} query={query} duration={3} />
      ))}
      {pages.map((url) => (
        <WebSearch key={url} url={url} />
      ))}
    </StepsSummary>
  )
}
