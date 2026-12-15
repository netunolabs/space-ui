import { IconChartBar, IconMessages } from "@tabler/icons-react"
import { useEffect, useState } from "react"

import { formatCount } from "@/components/ui/ai-chat/chat-format"
import { StepsSummary } from "@/components/ui/ai-chat/steps-summary"
import { WorkRow } from "@/components/ui/ai-chat/work-row"
import { Button } from "@/components/ui/button"

const ads = [
  "anúncio Kit Natal em vídeo",
  "anúncio Sérum C em carrossel",
  "anúncio Frete grátis",
  "anúncio Últimos dias",
]

export default function StepsSummaryLive() {
  const [run, setRun] = useState(1)
  const [finished, setFinished] = useState(0)
  const [stepStartedAt, setStepStartedAt] = useState(() => Date.now())
  const running = finished < ads.length
  const started = Math.min(finished + 1, ads.length)

  useEffect(() => {
    if (!running) return
    const step = window.setTimeout(() => {
      setFinished((count) => count + 1)
      setStepStartedAt(Date.now())
    }, 2500)
    return () => window.clearTimeout(step)
  }, [running, finished])

  const restart = () => {
    setRun(run + 1)
    setFinished(0)
    setStepStartedAt(Date.now())
  }

  return (
    <div className="grid w-full max-w-xl justify-items-start gap-3">
      <StepsSummary
        key={run}
        className="w-full"
        status={running ? "running" : "done"}
        segments={[
          {
            verb: { running: "Lendo", done: "Leu" },
            object: "18 mensagens do direct",
          },
          {
            verb: { running: "Consultando", done: "Consultou" },
            object: `métricas de ${formatCount(started, "anúncio", "anúncios")}`,
          },
        ]}
      >
        <WorkRow
          icon={IconMessages}
          verb="Leu"
          object="18 mensagens do direct de dezembro"
          duration={3}
        />
        {ads.slice(0, started).map((ad, index) => (
          <WorkRow
            key={ad}
            icon={IconChartBar}
            verb={{ running: "Consultando o", done: "Consultou o" }}
            object={ad}
            status={index < finished ? "done" : "running"}
            startedAt={stepStartedAt}
            duration={2}
          />
        ))}
      </StepsSummary>
      <Button
        size="xs"
        variant="outline"
        disabled={running}
        focusableWhenDisabled
        onClick={restart}
      >
        Rodar de novo
      </Button>
    </div>
  )
}
