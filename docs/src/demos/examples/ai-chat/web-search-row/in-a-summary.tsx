import { StepsSummary } from "@/components/ui/ai-chat/steps-summary"
import { WebSearch } from "@/components/ui/ai-chat/web-search"

const queries = ["corporate skincare gift kit", "year-end gifts for clients"]

const pages = [
  "https://marketing.example.com/marketing/year-end-gifts",
  "https://business.example.com/business/corporate-gifts-2026",
  "https://finance.example.com/consumer/beauty-kits-for-companies",
]

export default function WebSearchInASummary() {
  return (
    <StepsSummary
      className="w-full max-w-xl"
      segments={[
        { verb: "Searched", object: `${queries.length} terms` },
        { verb: "Opened", object: `${pages.length} pages` },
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
