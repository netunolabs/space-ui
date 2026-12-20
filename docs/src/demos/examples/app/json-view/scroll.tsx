import { JsonView } from "@/components/ui/app/json-view"

const page = {
  total: 48,
  nextPage: "https://api.example.com/v1/runs?page=2",
  runs: Array.from({ length: 8 }, (_, index) => ({
    id: `run_${2051 - index}`,
    status: index === 2 ? "failed" : "completed",
    durationMs: 1420 + index * 85,
  })),
}

export default function JsonViewScroll() {
  return <JsonView className="max-h-64 w-full max-w-sm" value={page} />
}
