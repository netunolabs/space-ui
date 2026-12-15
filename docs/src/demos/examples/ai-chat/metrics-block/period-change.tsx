import { useEffect, useState } from "react"

import {
  type MetricStat,
  MetricsBlock,
  type MetricsPeriod,
} from "@/components/ui/ai-chat/metrics-block"

const periods: MetricsPeriod[] = [
  { value: "week", label: "Esta semana", comparison: "à semana passada" },
  { value: "december", label: "Dezembro", comparison: "a novembro" },
]

const columns = [
  { label: "Gasto", kind: "currency" },
  { label: "Cliques", kind: "compact", better: "up" },
  { label: "CTR", kind: "percent", better: "up" },
  { label: "CPC", kind: "currency-cents", better: "down" },
] satisfies Omit<MetricStat, "value">[]

const results: Record<string, [current: number, before: number][]> = {
  week: [
    [2140, 1980],
    [8320, 7410],
    [1.9, 1.6],
    [0.26, 0.27],
  ],
  december: [
    [7860, 5120],
    [29_400, 21_800],
    [1.7, 1.8],
    [0.27, 0.23],
  ],
}

function statsFor(period: string): MetricStat[] {
  return columns.map((column, index) => {
    const [value, previous] = results[period][index]
    return { ...column, value, previous }
  })
}

export default function MetricsBlockPeriodChange() {
  const [period, setPeriod] = useState("week")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!loading) return
    const timer = setTimeout(() => setLoading(false), 1200)
    return () => clearTimeout(timer)
  }, [loading, period])

  return (
    <MetricsBlock
      className="w-full max-w-2xl"
      title="Campanha Verão 2027"
      platforms={["tiktok"]}
      stats={statsFor(period)}
      status={loading ? "loading" : "ready"}
      periods={periods}
      period={period}
      onPeriodChange={(next) => {
        setPeriod(next)
        setLoading(true)
      }}
      updatedAt="2026-12-14T08:50:00-03:00"
      now="2026-12-14T09:10:00-03:00"
    />
  )
}
