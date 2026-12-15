import { WebSearch } from "@/components/ui/ai-chat/web-search"

export default function WebSearchWhenItFails() {
  return (
    <div className="flex w-full max-w-xl flex-col">
      <WebSearch
        url="https://marketing.example.com/marketing/natal-2026"
        status="error"
        duration={12}
      />
      <WebSearch
        query="tendência de embalagem de presente 2026"
        status="stopped"
      />
      <WebSearch url="ftp://files.example.com/catalogo-natal.pdf" />
    </div>
  )
}
