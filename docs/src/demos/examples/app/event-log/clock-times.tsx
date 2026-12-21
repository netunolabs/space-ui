import { EventLog } from "@/components/ui/app/event-log"

const clock = new Intl.DateTimeFormat("en", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
  timeZone: "UTC",
})

const formatTime = (at: number) => clock.format(at)

export default function EventLogClockTimes() {
  return (
    <EventLog
      className="w-full max-w-md"
      label="Deploy events"
      formatTime={formatTime}
      events={[
        {
          id: "queued",
          at: Date.UTC(2025, 2, 4, 14, 30, 5),
          kind: "queued",
          summary: "Production, from Maya Chen",
        },
        {
          id: "building",
          at: Date.UTC(2025, 2, 4, 14, 30, 41),
          kind: "building",
          tone: "info",
          summary: "commit 3f9c1ab",
        },
        {
          id: "ready",
          at: Date.UTC(2025, 2, 4, 14, 32, 18),
          kind: "ready",
          tone: "success",
          summary: "https://app.example.com",
        },
      ]}
    />
  )
}
