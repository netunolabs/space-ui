import { useEffect, useRef, useState } from "react"

import { formatTime } from "@/components/ui/ai-chat/chat-format"
import {
  agentNamed,
  type Conversation,
  environments,
  record,
  recorded,
  type Turn,
} from "./inspector.data"

const CHECK_MS = 1200

export type TurnState = "running" | "done" | "failed" | "stopped"

export function stateOf(turn: Turn): TurnState {
  if (turn.stopped) return "stopped"
  if (turn.elapsed < turn.total) return "running"
  return turn.failure ? "failed" : "done"
}

export const eventsOf = ({ events, elapsed }: Turn) =>
  events.filter(({ at }) => at <= elapsed)

const turnId = () => crypto.randomUUID().slice(0, 6)

/* A live turn is a recording that plays at its own pace: one timer per event. */
function useConversations() {
  const [conversations, setConversations] = useState(recorded)
  const timers = useRef(new Map<string, number[]>())
  useEffect(() => {
    const running = timers.current
    return () => {
      for (const ids of running.values()) ids.forEach(window.clearTimeout)
    }
  }, [])

  const change = (id: string, next: Partial<Turn>) =>
    setConversations((all) =>
      all.map((conversation) => ({
        ...conversation,
        turns: conversation.turns.map((turn) =>
          turn.id === id ? { ...turn, ...next } : turn,
        ),
      })),
    )

  const play = (turn: Turn) =>
    timers.current.set(
      turn.id,
      turn.events.map(({ at }) =>
        window.setTimeout(() => change(turn.id, { elapsed: at }), at),
      ),
    )

  const stop = (id: string) => {
    timers.current.get(id)?.forEach(window.clearTimeout)
    change(id, { stopped: true })
  }

  return { conversations, setConversations, play, stop }
}

export function useInspector() {
  const { conversations, setConversations, play, stop } = useConversations()
  const [environmentId, setEnvironmentId] = useState("production")
  const [local, setLocal] = useState<"offline" | "checking" | "online">(
    "offline",
  )
  const [agentId, setAgentId] = useState("orders")
  const [openId, setOpenId] = useState<string | undefined>("late-delivery")
  const [inspectedId, inspect] = useState<string>()
  const [draft, setDraft] = useState("")
  const check = useRef(0)
  useEffect(() => () => window.clearTimeout(check.current), [])

  const here = conversations.filter(
    (one) => one.environmentId === environmentId,
  )
  const open = here.find(({ id }) => id === openId)
  const turns = open?.turns ?? []

  const show = (conversation: Conversation | undefined, agent = agentId) => {
    setOpenId(conversation?.id)
    setAgentId(conversation?.agentId ?? agent)
    inspect(undefined)
    setDraft("")
  }

  const send = (question: string) => {
    const agent = agentNamed(agentId)
    const turn = record({
      id: turnId(),
      at: formatTime(new Date()),
      agent,
      question,
      start: open ? "Warm" : "Cold",
      answer: agent.reply,
    })
    const live = { ...turn, elapsed: 0 }
    if (open)
      setConversations((all) =>
        all.map((one) =>
          one.id === open.id ? { ...one, turns: [...one.turns, live] } : one,
        ),
      )
    else {
      const started: Conversation = {
        id: turn.id,
        environmentId,
        agentId,
        title: question,
        turns: [live],
      }
      setConversations((all) => [started, ...all])
      setOpenId(started.id)
    }
    inspect(undefined)
    setDraft("")
    play(turn)
  }

  return {
    environments: environments.map((one) =>
      one.id === "local" ? { ...one, status: local } : one,
    ),
    environmentId,
    online: environmentId !== "local" || local === "online",
    checking: local === "checking",
    conversations: here,
    open,
    agent: agentNamed(agentId),
    inspected: turns.find(({ id }) => id === inspectedId) ?? turns.at(-1),
    inspect,
    draft,
    setDraft,
    send,
    stop,
    show,
    startWith: (agent: string) => show(undefined, agent),
    switchTo: (id: string) => {
      setEnvironmentId(id)
      show(
        conversations.find((one) => one.environmentId === id),
        "orders",
      )
    },
    checkAgain: () => {
      setLocal("checking")
      check.current = window.setTimeout(() => setLocal("online"), CHECK_MS)
    },
  }
}
