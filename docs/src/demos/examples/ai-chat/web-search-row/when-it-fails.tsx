import { WebSearch } from "@/components/ui/ai-chat/web-search"

export default function WebSearchWhenItFails() {
  return (
    <div className="flex w-full max-w-xl flex-col">
      <WebSearch
        url="https://marketing.example.com/marketing/holiday-2026"
        status="error"
        duration={12}
      />
      <WebSearch query="gift wrapping trends 2026" status="stopped" />
      <WebSearch url="ftp://files.example.com/holiday-catalog.pdf" />
    </div>
  )
}
