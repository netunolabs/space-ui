import { EventLog, type EventLogEntry } from "@/components/ui/app/event-log"

const events: EventLogEntry[] = [
  {
    id: "1",
    at: 3,
    kind: "session",
    tone: "info",
    summary: "sess_01J9Z4",
    detail: { type: "session", id: "sess_01J9Z4" },
  },
  { id: "2", at: 120, kind: "ping", summary: "The connection is alive" },
  {
    id: "3",
    at: 486,
    kind: "tool_call",
    tone: "warning",
    summary: "search_files",
    detail: { name: "search_files", input: { query: "Q3 report" } },
  },
  {
    id: "4",
    at: 1422,
    kind: "finish",
    tone: "success",
    summary: "stop · 312 tokens",
    detail: { reason: "stop", usage: { input: 1284, output: 312 } },
  },
]

export default function EventLogDemo() {
  return <EventLog className="w-full max-w-md" events={events} />
}
