import { EventLog, type EventLogEntry } from "@/components/ui/app/event-log"

const reply = "Revenue grew 12% in the third quarter, led by new accounts."

const events: EventLogEntry[] = reply.split(" ").map((word, index) => ({
  id: String(index),
  at: 480 + index * 34,
  kind: "text",
  summary: word,
  detail: { type: "text", delta: word, meta: { index, final: false } },
}))

export default function EventLogPanel() {
  return (
    <section
      aria-label="Inspector"
      className="flex h-72 w-full max-w-72 flex-col rounded-xl border bg-sidebar"
    >
      <p className="border-b px-3 py-2.5 text-xs text-muted-foreground">
        {events.length} events
      </p>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        <EventLog
          events={events}
          collapsedDepth={1}
          copyLabel="Copy the event"
          copiedLabel="Event copied"
        />
      </div>
    </section>
  )
}
