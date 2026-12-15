import { WebSearch } from "@/components/ui/ai-chat/web-search"

export default function WebSearchDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col">
      <WebSearch query="kit presente skincare natal 2026" duration={2} />
      <WebSearch url="https://noticias.example.com/economia/varejo-natal" />
    </div>
  )
}
