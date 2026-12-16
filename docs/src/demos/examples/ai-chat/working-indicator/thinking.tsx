import { IconChartBar } from "@tabler/icons-react"
import { useState } from "react"

import { ReasoningRow } from "@/components/ui/ai-chat/reasoning-row"
import { WorkRow } from "@/components/ui/ai-chat/work-row"
import { WorkingIndicator } from "@/components/ui/ai-chat/working-indicator"
import { Button } from "@/components/ui/button"

const lines = [
  "The December remarketing CPA dropped to $7.10 this week.",
  "The interest audience is saturated: frequency went past 3.4.",
  "It makes sense to move $200 a day from one ad set to the other.",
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
          verb="Checked"
          object="the CPA of 4 ad sets in Meta Ads"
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
        {thinking ? "Finish thinking" : "Think again"}
      </Button>
    </div>
  )
}
