import { IconChartBar } from "@tabler/icons-react"
import { useState } from "react"

import {
  AgentDelegation,
  type AgentDelegationStatus,
} from "@/components/ui/ai-chat/agent-delegation"
import { WorkRow } from "@/components/ui/ai-chat/work-row"
import { Button } from "@/components/ui/button"

type Stage = Extract<AgentDelegationStatus, "calling" | "working" | "returned">

const stages: Record<Stage, { next: Stage; button: string }> = {
  calling: { next: "working", button: "Reports starts" },
  working: { next: "returned", button: "Reports answers" },
  returned: { next: "calling", button: "Call again" },
}

const answer =
  "November CPA was $13.20, 8% below October. The Holiday Kit drove the drop."

export default function AgentDelegationLiveCall() {
  const [status, setStatus] = useState<Stage>("calling")
  const [startedAt, setStartedAt] = useState(() => Date.now())
  const [duration, setDuration] = useState<number>()

  const advance = () => {
    const following = stages[status].next
    if (following === "returned")
      setDuration(Math.round((Date.now() - startedAt) / 1000))
    if (following === "calling") {
      setStartedAt(Date.now())
      setDuration(undefined)
    }
    setStatus(following)
  }

  return (
    <div className="flex w-full max-w-xl flex-col items-start gap-3">
      <AgentDelegation
        className="w-full"
        agent={{ name: "Reports", hue: "saturn" }}
        task="compare the CPA with October"
        status={status}
        startedAt={startedAt}
        duration={duration}
        answer={status === "returned" ? answer : undefined}
      >
        {status !== "calling" && (
          <>
            <WorkRow
              icon={IconChartBar}
              verb="Checked"
              object="the October and November CPA"
              duration={3}
            />
            <WorkRow
              icon={IconChartBar}
              verb={{ running: "Comparing", done: "Compared" }}
              object="the 3 campaigns"
              status={status === "working" ? "running" : "done"}
            />
          </>
        )}
      </AgentDelegation>
      <Button size="compact" variant="outline" onClick={advance}>
        {stages[status].button}
      </Button>
    </div>
  )
}
