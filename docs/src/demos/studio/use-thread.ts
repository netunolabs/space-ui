import { useEffect, useReducer, useState } from "react"

import { type Agent, scenarioFor } from "./agents"
import {
  emptyThread,
  isWorking,
  type ThreadAction,
  threadReducer,
} from "./threads"

const TICK_MS = 50

type WithoutTime<T> = T extends unknown ? Omit<T, "at"> : never

export function useThread(agent: Agent) {
  const [thread, run] = useReducer(threadReducer, emptyThread)
  const [now, setNow] = useState(0)
  const working = isWorking(thread, now)

  const dispatch = (action: WithoutTime<ThreadAction>) => {
    const at = Date.now()
    setNow(at)
    run({ ...action, at })
  }

  useEffect(() => {
    if (!working) return
    const timer = window.setInterval(() => {
      const at = Date.now()
      setNow(at)
      run({ type: "tick", at })
    }, TICK_MS)
    return () => window.clearInterval(timer)
  }, [working])

  const send = (text: string) =>
    dispatch({
      type: "send",
      message: { text, scenario: scenarioFor(agent, text) },
    })

  return { thread, now, working, dispatch, send }
}

export type ThreadState = ReturnType<typeof useThread>
