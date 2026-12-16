import { useState } from "react"

import {
  type PublishStatus,
  StatusLabel,
} from "@/components/ui/ai-chat/status-label"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

type Slot = { title: string; status: PublishStatus; at?: string }

const calendar: Slot[] = [
  {
    title: "Holiday Kit launch live stream",
    status: "scheduled",
    at: "2026-12-11T18:00:00-03:00",
  },
  {
    title: "Story with the countdown",
    status: "pending-approval",
  },
  {
    title: "Carousel of gifts up to $100",
    status: "published",
    at: "2026-12-09T10:30:00-03:00",
  },
  {
    title: "Holiday Kit ad for Lisbon",
    status: "live",
  },
]

type Zone = "America/Sao_Paulo" | "Europe/Lisbon"

const zones: { id: Zone; city: string }[] = [
  { id: "America/Sao_Paulo", city: "Brasília" },
  { id: "Europe/Lisbon", city: "Lisbon" },
]

export default function StatusPillTimeZone() {
  const [zone, setZone] = useState<Zone>("America/Sao_Paulo")

  return (
    <section className="grid w-full max-w-md gap-2 rounded-xl bg-background p-3 ring-1 ring-border">
      <div className="flex items-center gap-2 pl-1">
        <h4 className="flex-1 text-sm font-medium">Calendar for the week</h4>
        <SegmentedControl
          size="compact"
          aria-label="Time zone"
          value={zone}
          onValueChange={(next) => next && setZone(next)}
        >
          {zones.map(({ id, city }) => (
            <SegmentedControlItem key={id} value={id}>
              {city}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </div>
      <ul className="grid gap-1">
        {calendar.map((slot) => (
          <li
            key={slot.title}
            className="flex items-center gap-3 rounded-lg bg-surface-recessed px-3 py-2"
          >
            <span className="min-w-0 flex-1 truncate text-sm">
              {slot.title}
            </span>
            <StatusLabel status={slot.status} at={slot.at} timeZone={zone} />
          </li>
        ))}
      </ul>
    </section>
  )
}
