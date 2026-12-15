import { IconChartBar } from "@tabler/icons-react"
import { useState } from "react"

import { ReasoningRow } from "@/components/ui/ai-chat/reasoning-row"
import { WorkRow } from "@/components/ui/ai-chat/work-row"
import { WorkingIndicator } from "@/components/ui/ai-chat/working-indicator"
import { Button } from "@/components/ui/button"

const lines = [
  "O CPA do Remarketing dezembro caiu para R$ 7,10 nesta semana.",
  "O público de interesse está saturado: a frequência passou de 3,4.",
  "Faz sentido mover R$ 200 por dia de um conjunto para o outro.",
]

export default function WorkingIndicatorThinking() {
  const [startedAt, setStartedAt] = useState(() => Date.now())
  const [thoughtFor, setThoughtFor] = useState<number>()
  const thinking = thoughtFor === undefined
  const reasoning = lines.map((line) => <p key={line}>{line}</p>)

  const toggle = () => {
    if (thinking) {
      setThoughtFor(Math.round((Date.now() - startedAt) / 1000))
      return
    }
    setStartedAt(Date.now())
    setThoughtFor(undefined)
  }

  return (
    <div className="grid w-full max-w-xl justify-items-start gap-3">
      <div className="w-full">
        <WorkRow
          icon={IconChartBar}
          verb="Consultou"
          object="o CPA de 4 conjuntos no Meta Ads"
          duration={5}
        />
        {!thinking && (
          <ReasoningRow duration={thoughtFor}>{reasoning}</ReasoningRow>
        )}
        <WorkingIndicator
          reasoning={thinking ? reasoning : undefined}
          reasoningStartedAt={startedAt}
        />
      </div>
      <Button size="xs" variant="outline" onClick={toggle}>
        {thinking ? "Terminar de pensar" : "Pensar de novo"}
      </Button>
    </div>
  )
}
