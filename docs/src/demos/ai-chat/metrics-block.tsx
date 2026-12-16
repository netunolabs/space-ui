import { useState } from "react"

import {
  type MetricStat,
  MetricsBlock,
} from "@/components/ui/ai-chat/metrics-block"
import { UserMessage } from "@/components/ui/ai-chat/user-message"

const now = "2026-12-10T14:32:00-03:00"

const stats: MetricStat[] = [
  {
    label: "Spend",
    value: 8420.37,
    previous: 7135.9,
    kind: "currency",
    exact: "$8,420.37 in the last 7 days",
    definition: "Spend: how much of the budget the campaign used.",
    trend: [4, 5, 7, 6, 10, 11, 14, 16],
    question: "Why did spend go up 18%?",
  },
  {
    label: "Reach",
    value: 412318,
    previous: 378204,
    kind: "compact",
    better: "up",
    unit: "people",
    exact: "412,318 people",
    definition: "Reach: different people who saw the ad.",
    trend: [6, 7, 6, 9, 8, 11, 10, 12],
    question: "Where did the extra reach come from?",
  },
  {
    label: "CPA",
    value: 23.4,
    previous: 20.89,
    kind: "currency-cents",
    better: "down",
    exact: "$23.40 per purchase",
    definition: "CPA: cost per acquisition.",
    trend: [5, 6, 5, 8, 9, 10, 11, 13],
    question: "Why did CPA go up?",
  },
  {
    label: "ROAS",
    value: 3.1,
    previous: 3.5,
    kind: "number",
    better: "up",
    change: "absolute",
    exact: "$3.10 in revenue for every $1",
    definition: "ROAS: return on ad spend.",
    trend: [15, 14, 15, 12, 11, 9, 8, 6],
    question: "How do we get ROAS back to 3.5?",
  },
]

export default function MetricsBlockDemo() {
  const [question, setQuestion] = useState<string>()

  return (
    <div className="flex w-full max-w-2xl flex-col gap-2">
      <MetricsBlock
        title="Holiday 2026 campaign"
        platforms={["meta"]}
        stats={stats}
        updatedAt="2026-12-10T12:30:00-03:00"
        now={now}
        link={{
          label: "Open in Meta Ads",
          href: "https://adsmanager.facebook.com/",
        }}
        onAsk={setQuestion}
      />
      {question && <UserMessage text={question} />}
    </div>
  )
}
