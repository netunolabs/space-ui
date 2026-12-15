import { IconChartBar } from "@tabler/icons-react"
import { useEffect, useState } from "react"

import {
  formatCompact,
  formatCurrency,
} from "@/components/ui/ai-chat/chat-format"
import {
  WorkRow,
  WorkRowLines,
  WorkRowNote,
} from "@/components/ui/ai-chat/work-row"
import { Button } from "@/components/ui/button"

type Step = { startedAt: number; duration?: number }

const campaigns = [
  { name: "Kit Natal", reach: 48_200, cpa: 12.4 },
  { name: "Sérum C", reach: 21_700, cpa: 18.9 },
  { name: "Remarketing dezembro", reach: 9_800, cpa: 7.35 },
]

export default function WorkRowDemo() {
  const [step, setStep] = useState<Step>(() => ({
    startedAt: Date.now() - 3000,
  }))
  const running = step.duration === undefined

  useEffect(() => {
    if (!running) return
    const timer = window.setTimeout(() => {
      setStep((current) => ({
        ...current,
        duration: Math.round((Date.now() - current.startedAt) / 1000),
      }))
    }, 4000)
    return () => window.clearTimeout(timer)
  }, [running, step.startedAt])

  return (
    <div className="grid w-full max-w-xl justify-items-start gap-3">
      <WorkRow
        className="w-full"
        icon={IconChartBar}
        verb={{ running: "Consultando", done: "Consultou" }}
        object="métricas de 3 campanhas no Meta Ads"
        status={running ? "running" : "done"}
        startedAt={step.startedAt}
        duration={step.duration}
      >
        {!running && (
          <WorkRowLines>
            {campaigns.map((campaign) => (
              <p key={campaign.name}>
                <b>{campaign.name}</b>: {formatCompact(campaign.reach)} de
                alcance, CPA de {formatCurrency(campaign.cpa)}
              </p>
            ))}
            <WorkRowNote>Meta Ads, últimos 7 dias.</WorkRowNote>
          </WorkRowLines>
        )}
      </WorkRow>
      <Button
        size="xs"
        variant="outline"
        onClick={() => setStep({ startedAt: Date.now() })}
      >
        Consultar de novo
      </Button>
    </div>
  )
}
