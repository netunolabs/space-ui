import { useEffect, useState } from "react"

import { EventLog, type EventLogEntry } from "@/components/ui/app/event-log"
import { Button } from "@/components/ui/button"

const job: EventLogEntry[] = [
  {
    id: "started",
    at: 0,
    kind: "started",
    tone: "info",
    summary: "Nightly export",
    detail: { job: "nightly-export", worker: 4 },
  },
  {
    id: "read",
    at: 640,
    kind: "read",
    summary: "1,284 rows",
    detail: { table: "orders", rows: 1284 },
  },
  {
    id: "retry",
    at: 1310,
    kind: "retry",
    tone: "warning",
    summary: "The upload timed out, attempt 2 of 3",
    detail: { attempt: 2, reason: "timeout" },
  },
  {
    id: "done",
    at: 2180,
    kind: "done",
    tone: "success",
    summary: "orders.csv, 412 KB",
    detail: { file: "orders.csv", bytes: 421888 },
  },
]

export default function EventLogLive() {
  const [count, setCount] = useState(0)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => {
      setCount(count + 1)
      setRunning(count + 1 < job.length)
    }, 700)
    return () => clearTimeout(timer)
  }, [running, count])

  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3">
      <Button
        size="compact"
        variant="outline"
        disabled={running}
        onClick={() => {
          setCount(0)
          setRunning(true)
        }}
      >
        {running ? "Running" : "Run the job"}
      </Button>
      <EventLog
        className="w-full"
        events={job.slice(0, count)}
        label="Job events"
        emptyLabel="The events appear here as the job runs."
      />
    </div>
  )
}
