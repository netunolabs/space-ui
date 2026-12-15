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
  calling: { next: "working", button: "Relatórios começa" },
  working: { next: "returned", button: "Relatórios responde" },
  returned: { next: "calling", button: "Chamar de novo" },
}

const answer =
  "O CPA de novembro ficou em R$ 13,20, 8% abaixo de outubro. O Kit Natal puxou a queda."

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
        agent={{ name: "Relatórios", hue: "saturno" }}
        task="comparar o CPA com outubro"
        status={status}
        startedAt={startedAt}
        duration={duration}
        answer={status === "returned" ? answer : undefined}
      >
        {status !== "calling" && (
          <>
            <WorkRow
              icon={IconChartBar}
              verb="Consultou"
              object="o CPA de outubro e de novembro"
              duration={3}
            />
            <WorkRow
              icon={IconChartBar}
              verb={{ running: "Comparando", done: "Comparou" }}
              object="as 3 campanhas"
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
