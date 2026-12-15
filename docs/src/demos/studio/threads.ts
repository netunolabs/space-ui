import type { Icon } from "@tabler/icons-react"
import type { ComponentType } from "react"

import type { QueuedMessage } from "@/components/ui/ai-chat/message-queue"
import type { WorkVerb } from "@/components/ui/ai-chat/work-row"

export type Step = { icon: Icon; verb: WorkVerb; object: string; ms: number }

/* `elapsed` conta do fim do texto: o resultado aparece e avança com o mesmo relógio do turno. */
export type ResultProps = { elapsed: number; onSend: (text: string) => void }

export type Scenario = {
  match: RegExp
  steps: Step[]
  reply: string
  resultMs?: number
  Result?: ComponentType<ResultProps>
}

export type Turn = {
  id: number
  prompt: string
  scenario: Scenario
  startedAt: number
  stoppedAt?: number
}

type Waiting = QueuedMessage & { scenario: Scenario }

export type Thread = {
  turns: Turn[]
  queue: Waiting[]
  unread: boolean
  lastId: number
}

export const emptyThread: Thread = {
  turns: [],
  queue: [],
  unread: false,
  lastId: 0,
}

const MS_PER_CHAR = 13

export function timeline(scenario: Scenario) {
  const steps = scenario.steps.reduce((total, step) => total + step.ms, 0)
  const text = steps + scenario.reply.length * MS_PER_CHAR
  return { steps, text, end: text + (scenario.resultMs ?? 0) }
}

export const shownText = (scenario: Scenario, elapsed: number) =>
  scenario.reply.slice(0, Math.max(0, Math.floor(elapsed / MS_PER_CHAR)))

export function elapsedOf(turn: Turn, now: number) {
  const ran = (turn.stoppedAt ?? now) - turn.startedAt
  return Math.min(Math.max(0, ran), timeline(turn.scenario).end)
}

export function isWorking(thread: Thread, now: number) {
  const last = thread.turns.at(-1)
  if (!last || last.stoppedAt !== undefined) return false
  return elapsedOf(last, now) < timeline(last.scenario).end
}

export type Message = { text: string; scenario: Scenario }

export type ThreadAction = { at: number } & (
  | { type: "send"; message: Message }
  | { type: "send-queued"; id: string }
  | { type: "drop-queued"; id: string }
  | { type: "stop" }
  | { type: "tick"; watching: boolean }
  | { type: "read" }
  | { type: "reset" }
)

function start(thread: Thread, message: Message, at: number): Thread {
  const id = thread.lastId + 1
  const { text: prompt, scenario } = message
  const turn: Turn = { id, prompt, scenario, startedAt: at }
  return { ...thread, turns: [...thread.turns, turn], lastId: id }
}

function stopLast(thread: Thread, at: number): Thread {
  const turns = thread.turns.map((turn, index) =>
    index === thread.turns.length - 1 ? { ...turn, stoppedAt: at } : turn,
  )
  return { ...thread, turns }
}

function startNext(thread: Thread, at: number): Thread {
  const [next, ...queue] = thread.queue
  return next ? start({ ...thread, queue }, next, at) : thread
}

function send(thread: Thread, message: Message, at: number): Thread {
  if (!isWorking(thread, at)) return start(thread, message, at)
  const lastId = thread.lastId + 1
  const waiting = { ...message, id: `fila-${lastId}` }
  return { ...thread, queue: [...thread.queue, waiting], lastId }
}

function sendQueued(thread: Thread, id: string, at: number): Thread {
  const message = thread.queue.find((item) => item.id === id)
  if (!message) return thread
  const queue = thread.queue.filter((item) => item !== message)
  return start({ ...stopLast(thread, at), queue }, message, at)
}

export function threadReducer(thread: Thread, action: ThreadAction): Thread {
  const { at } = action
  switch (action.type) {
    case "send":
      return send(thread, action.message, at)
    case "send-queued":
      return sendQueued(thread, action.id, at)
    case "drop-queued":
      return {
        ...thread,
        queue: thread.queue.filter((item) => item.id !== action.id),
      }
    case "stop":
      return startNext(stopLast(thread, at), at)
    case "tick":
      if (isWorking(thread, at)) return thread
      return startNext({ ...thread, unread: !action.watching }, at)
    case "read":
      return { ...thread, unread: false }
    case "reset":
      return emptyThread
  }
}
