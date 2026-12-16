import { useEffect, useRef, useState } from "react"

import type { AgentProfile } from "@/components/ui/ai-chat/agent-header"
import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import type { QueuedMessage } from "@/components/ui/ai-chat/message-queue"
import { UserMessage } from "@/components/ui/ai-chat/user-message"

type Turn = {
  id: number
  from: "person" | "agent"
  text: string
  duringWork?: boolean
}

/* The reply is decided when the work ends, not when the message goes out. */
type Job = QueuedMessage & { reply: () => string }

/* One request at a time: what arrives during the work waits in the queue, or joins the current work with "now". */
export function useAgentTurns(workMs: number) {
  const [turns, setTurns] = useState<Turn[]>([])
  const [queue, setQueue] = useState<Job[]>([])
  const [working, setWorking] = useState(false)
  const waiting = useRef<Job[]>([])
  const timer = useRef(0)
  const lastId = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const add = (from: Turn["from"], text: string, duringWork?: boolean) =>
    setTurns((all) => [...all, { id: all.length, from, text, duringWork }])
  const line = (jobs: Job[]) => {
    waiting.current = jobs
    setQueue(jobs)
  }

  const start = (job: Job) => {
    add("person", job.text)
    setWorking(true)
    timer.current = window.setTimeout(() => {
      add("agent", job.reply())
      next()
    }, workMs)
  }
  const next = () => {
    const [job, ...rest] = waiting.current
    line(rest)
    if (job) start(job)
    else setWorking(false)
  }

  const send = (text: string, reply: () => string, now = false) => {
    if (!working) start({ id: "", text, reply })
    else if (now) add("person", text, true)
    else {
      lastId.current += 1
      line([...waiting.current, { id: `queue-${lastId.current}`, text, reply }])
    }
  }
  const stop = () => {
    window.clearTimeout(timer.current)
    next()
  }
  const drop = (message: QueuedMessage) =>
    line(waiting.current.filter((job) => job.id !== message.id))
  const sendNow = (message: QueuedMessage) => {
    drop(message)
    add("person", message.text, true)
  }

  return { turns, queue, working, send, stop, drop, sendNow }
}

export function TurnList({
  turns,
  agent,
}: {
  turns: Turn[]
  agent: AgentProfile
}) {
  return turns.map((turn) =>
    turn.from === "person" ? (
      <UserMessage
        key={turn.id}
        headingLevel={2}
        text={turn.text}
        workStatus={turn.duringWork ? "sent" : undefined}
      />
    ) : (
      <AgentMessage
        key={turn.id}
        agentName={agent.name}
        hue={agent.hue}
        headingLevel={2}
      >
        <p>{turn.text}</p>
      </AgentMessage>
    ),
  )
}
