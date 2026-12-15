import { useEffect, useState } from "react"

import {
  type MetricStat,
  MetricsBlock,
} from "@/components/ui/ai-chat/metrics-block"

const now = "2026-12-14T09:10:00-03:00"

const metaOnly: MetricStat[] = [
  { label: "Investimento", value: 3280, previous: 3010, kind: "currency" },
  { label: "Vendas", value: 141, previous: 118, better: "up" },
  {
    label: "Custo por venda",
    value: 23.26,
    previous: 25.51,
    kind: "currency-cents",
    better: "down",
  },
]

const withGoogle: MetricStat[] = [
  { label: "Investimento", value: 5170, previous: 4630, kind: "currency" },
  { label: "Vendas", value: 233, previous: 196, better: "up" },
  {
    label: "Custo por venda",
    value: 22.19,
    previous: 23.62,
    kind: "currency-cents",
    better: "down",
  },
]

export default function MetricsBlockStaleAndPartial() {
  const [updatedAt, setUpdatedAt] = useState("2026-12-12T18:40:00-03:00")
  const [refreshing, setRefreshing] = useState(false)
  const complete = updatedAt === now

  useEffect(() => {
    if (!refreshing) return
    const timer = setTimeout(() => {
      setUpdatedAt(now)
      setRefreshing(false)
    }, 1500)
    return () => clearTimeout(timer)
  }, [refreshing])

  return (
    <MetricsBlock
      className="w-full max-w-xl"
      title="Conta Lumi Cosméticos"
      platforms={["meta", "google"]}
      stats={complete ? withGoogle : metaOnly}
      partial={
        complete
          ? undefined
          : "Não veio o Google Ads · os números abaixo são só do Meta Ads"
      }
      onRetry={() => setRefreshing(true)}
      updatedAt={updatedAt}
      now={now}
      refreshing={refreshing}
      onRefresh={() => setRefreshing(true)}
    />
  )
}
