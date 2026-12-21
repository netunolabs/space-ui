import {
  EventLog,
  type EventLogEntry,
  type EventLogTone,
} from "@/components/ui/app/event-log"

type RequestLine = { id: string; ms: number; status: number; path: string }

const lines: RequestLine[] = [
  { id: "a1", ms: 12, status: 200, path: "/v1/workspaces/northwind" },
  { id: "a2", ms: 96, status: 304, path: "/v1/agents" },
  { id: "a3", ms: 214, status: 429, path: "/v1/runs" },
  { id: "a4", ms: 1240, status: 502, path: "/v1/runs" },
]

function toneOf(status: number): EventLogTone {
  if (status >= 500) return "danger"
  if (status >= 400) return "warning"
  return status >= 300 ? "neutral" : "success"
}

const toEntry = (line: RequestLine): EventLogEntry => ({
  id: line.id,
  at: line.ms,
  kind: String(line.status),
  tone: toneOf(line.status),
  summary: line.path,
  detail: line,
})

export default function EventLogFromYourData() {
  return (
    <EventLog
      className="w-full max-w-md"
      events={lines.map(toEntry)}
      label="API requests"
    />
  )
}
