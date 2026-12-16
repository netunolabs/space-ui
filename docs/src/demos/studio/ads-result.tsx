import {
  type MetricStat,
  MetricsBlock,
} from "@/components/ui/ai-chat/metrics-block"
import { NextStepSuggestions } from "@/components/ui/ai-chat/next-step-suggestions"
import type { ResultProps } from "./threads"

const stats: MetricStat[] = [
  { label: "Spent", value: 2480, previous: 2390, kind: "currency" },
  {
    label: "Bookings",
    value: 64,
    previous: 46,
    kind: "number",
    better: "up",
  },
  {
    label: "Cost per booking",
    value: 38.75,
    previous: 51.96,
    kind: "currency-cents",
    better: "down",
  },
  {
    label: "Return",
    value: 6.1,
    previous: 4.7,
    kind: "number",
    better: "up",
    change: "absolute",
  },
]

export function AdsResult({ onSend }: ResultProps) {
  return (
    <>
      <MetricsBlock
        title="Summer campaign · Dec 7 – 13"
        platforms={["meta"]}
        stats={stats}
        updatedAt="2026-12-14T09:10:00-03:00"
        now="2026-12-14T09:40:00-03:00"
      />
      <NextStepSuggestions
        suggestions={["Compare with the November campaign"]}
        onSelect={(text) => onSend(text)}
      />
    </>
  )
}
