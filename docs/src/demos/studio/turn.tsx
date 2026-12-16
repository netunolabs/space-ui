import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { TurnSummary } from "@/components/ui/ai-chat/turn-summary"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { WorkRow } from "@/components/ui/ai-chat/work-row"
import type { Agent } from "./agents"
import {
  elapsedOf,
  type Scenario,
  shownText,
  type Turn,
  timeline,
} from "./threads"

type TurnViewProps = {
  turn: Turn
  now: number
  agent: Agent
  onSend: (text: string) => void
}

/* The rows are siblings in the column: the conversation scroll only looks at the list's direct children. */
export function TurnView({ turn, now, agent, onSend }: TurnViewProps) {
  const { scenario, stoppedAt, prompt } = turn
  const { profile } = agent
  const elapsed = elapsedOf(turn, now)
  const { steps, text, end } = timeline(scenario)
  const stopped = stoppedAt !== undefined && elapsed < end
  const writing = elapsed < text && !stopped
  return (
    <>
      <UserMessage headingLevel={2} text={prompt} />
      <Work scenario={scenario} elapsed={elapsed} stopped={stopped} />
      {elapsed > steps && (
        <AgentMessage
          agentName={profile.name}
          hue={profile.hue}
          headingLevel={2}
          streaming={writing}
        >
          <p>{shownText(scenario, elapsed - steps)}</p>
          {scenario.Result && elapsed >= text && (
            <div className="animate-fade reduced-motion:animate-none">
              <scenario.Result elapsed={elapsed - text} onSend={onSend} />
            </div>
          )}
        </AgentMessage>
      )}
      {stopped && (
        <p role="status" className="px-2 text-sm text-muted-foreground">
          You stopped the reply.
        </p>
      )}
    </>
  )
}

type WorkProps = { scenario: Scenario; elapsed: number; stopped: boolean }

function Work({ scenario, elapsed, stopped }: WorkProps) {
  const [open, setOpen] = useState(false)
  const { steps } = timeline(scenario)
  const running = elapsed < steps && !stopped
  return (
    <TurnSummary
      status={running ? "running" : "done"}
      duration={Math.max(1, Math.round(Math.min(elapsed, steps) / 1000))}
      open={running || open}
      onOpenChange={setOpen}
    >
      {visibleSteps(scenario, elapsed).map(({ step, done }) => (
        <WorkRow
          key={step.object}
          icon={step.icon}
          verb={step.verb}
          object={step.object}
          status={stepStatus(done, stopped)}
        />
      ))}
    </TurnSummary>
  )
}

function stepStatus(done: boolean, stopped: boolean) {
  if (done) return "done"
  return stopped ? "stopped" : "running"
}

function visibleSteps({ steps }: Scenario, elapsed: number) {
  let start = 0
  return steps.flatMap((step) => {
    const from = start
    start += step.ms
    return elapsed >= from ? [{ step, done: elapsed >= start }] : []
  })
}
