import { WebSearch } from "@/components/ui/ai-chat/web-search"

export default function WebSearchDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col">
      <WebSearch query="holiday skincare gift kit 2026" duration={2} />
      <WebSearch url="https://news.example.com/economy/holiday-retail" />
    </div>
  )
}
