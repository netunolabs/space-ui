import { useEffect, useState } from "react"

import { Skeleton } from "@/components/ui/ai-chat/activity-motion"
import {
  formatCompact,
  formatNumber,
} from "@/components/ui/ai-chat/chat-format"
import { Button } from "@/components/ui/button"

const metrics = [
  { label: "Alcance", value: formatCompact(61_400) },
  { label: "Salvamentos", value: formatNumber(2_318) },
  { label: "Cliques no link", value: formatNumber(947) },
]

export default function ActivityMotionLoadingCards() {
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!loading) return
    const timer = window.setTimeout(() => setLoading(false), 2000)
    return () => window.clearTimeout(timer)
  }, [loading])

  return (
    <div className="grid w-full max-w-md justify-items-start gap-4 text-sm">
      {loading ? (
        <div
          role="status"
          aria-label="Carregando as métricas da semana"
          className="grid w-full gap-3"
        >
          <div className="grid gap-2">
            <Skeleton className="w-11/12" />
            <Skeleton className="w-2/5" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {metrics.map((metric) => (
              <Skeleton
                key={metric.label}
                variant="shimmer"
                className="h-15 rounded-lg"
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="grid w-full gap-3">
          <p>
            De 1 a 7 de dezembro, os Reels do Kit Natal puxaram o alcance da
            conta para cima.
          </p>
          <dl className="grid grid-cols-3 gap-2">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-lg px-3 py-2 ring-1 ring-border"
              >
                <dt className="text-xs text-muted-foreground">
                  {metric.label}
                </dt>
                <dd className="text-base font-medium tabular-nums">
                  {metric.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      <Button
        size="compact"
        variant="outline"
        disabled={loading}
        focusableWhenDisabled
        onClick={() => setLoading(true)}
      >
        Atualizar as métricas
      </Button>
    </div>
  )
}
