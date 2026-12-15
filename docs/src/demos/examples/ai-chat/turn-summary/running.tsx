import { IconChartBar, IconFileText } from "@tabler/icons-react"
import { useState } from "react"

import { TurnSummary } from "@/components/ui/ai-chat/turn-summary"
import { WorkRow } from "@/components/ui/ai-chat/work-row"
import { Button } from "@/components/ui/button"

type Turn = { startedAt: number; seconds?: number }

export default function TurnSummaryRunning() {
  const [turn, setTurn] = useState<Turn>(() => ({
    startedAt: Date.now() - 12_000,
  }))
  const running = turn.seconds === undefined

  const finish = () =>
    setTurn((current) => ({
      ...current,
      seconds: Math.round((Date.now() - current.startedAt) / 1000),
    }))

  return (
    <div className="grid w-full max-w-xl justify-items-start gap-3">
      <TurnSummary
        className="w-full"
        status={running ? "running" : "done"}
        startedAt={turn.startedAt}
        duration={turn.seconds}
      >
        <WorkRow
          icon={IconChartBar}
          verb="Consultou"
          object="o alcance dos 12 posts de novembro"
          duration={9}
        />
        <WorkRow
          icon={IconFileText}
          verb="Escreveu"
          object="o rascunho do relatório do mês"
          duration={14}
        />
      </TurnSummary>
      <Button
        size="xs"
        variant="outline"
        onClick={running ? finish : () => setTurn({ startedAt: Date.now() })}
      >
        {running ? "Terminar o turno" : "Começar outro turno"}
      </Button>
    </div>
  )
}
