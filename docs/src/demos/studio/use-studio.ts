import { useEffect, useState } from "react"

import type { SidebarAgentStatus } from "@/components/ui/ai-chat/sidebar-agent-item"
import { type Agent, agents, scenarioFor } from "./agents"
import {
  emptyThread,
  isWorking,
  type Thread,
  type ThreadAction,
  threadReducer,
} from "./threads"

const TICK_MS = 50

type Threads = Record<string, Thread>

type WithoutTime<T> = T extends unknown ? Omit<T, "at"> : never

const firstThreads: Threads = Object.fromEntries(
  agents.map((agent) => [agent.id, emptyThread]),
)

export function useStudio() {
  const [threads, setThreads] = useState(firstThreads)
  const [currentId, setCurrentId] = useState(agents[0].id)
  const [now, setNow] = useState(0)

  const dispatch = (id: string, action: WithoutTime<ThreadAction>) => {
    const at = Date.now()
    setNow(at)
    setThreads((all) => ({
      ...all,
      [id]: threadReducer(all[id], { ...action, at }),
    }))
  }

  const busy = Object.keys(threads).filter((id) => isWorking(threads[id], now))
  const busyKey = busy.join(" ")
  useEffect(() => {
    if (!busyKey) return
    const ids = busyKey.split(" ")
    const timer = window.setInterval(() => {
      const at = Date.now()
      setNow(at)
      setThreads((all) => {
        const next = { ...all }
        for (const id of ids) {
          const watching = id === currentId
          next[id] = threadReducer(all[id], { type: "tick", watching, at })
        }
        return next
      })
    }, TICK_MS)
    return () => window.clearInterval(timer)
  }, [busyKey, currentId])

  const statusOf = (agent: Agent): SidebarAgentStatus => {
    if (busy.includes(agent.id)) return "working"
    return threads[agent.id].unread ? "unread" : "idle"
  }

  return {
    threads,
    now,
    current: agents.find((agent) => agent.id === currentId) ?? agents[0],
    statusOf,
    open: (agent: Agent) => {
      setCurrentId(agent.id)
      dispatch(agent.id, { type: "read" })
    },
    send: (agent: Agent, text: string) =>
      dispatch(agent.id, {
        type: "send",
        message: { text, scenario: scenarioFor(agent, text) },
      }),
    dispatch,
  }
}

export type Studio = ReturnType<typeof useStudio>
