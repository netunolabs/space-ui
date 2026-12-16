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
          verb="Checked"
          object="the reach of the 12 November posts"
          duration={9}
        />
        <WorkRow
          icon={IconFileText}
          verb="Wrote"
          object="the draft of the monthly report"
          duration={14}
        />
      </TurnSummary>
      <Button
        size="xs"
        variant="outline"
        onClick={running ? finish : () => setTurn({ startedAt: Date.now() })}
      >
        {running ? "End the turn" : "Start another turn"}
      </Button>
    </div>
  )
}
