import { useState } from "react"

import { ChatTime } from "@/components/ui/ai-chat/chat-time"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

const zones = [
  { value: "America/Sao_Paulo", label: "Brasília" },
  { value: "Europe/Lisbon", label: "Lisboa" },
  { value: "America/New_York", label: "Nova York" },
]

export default function ChatTimeTimeZone() {
  const [timeZone, setTimeZone] = useState(zones[0].value)

  return (
    <div className="grid w-full max-w-md gap-4 text-sm">
      <SegmentedControl
        aria-label="Fuso horário"
        size="compact"
        value={timeZone}
        onValueChange={(next) => next && setTimeZone(next)}
        className="justify-self-start"
      >
        {zones.map((zone) => (
          <SegmentedControlItem key={zone.value} value={zone.value}>
            {zone.label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
        <dt className="text-muted-foreground">Post do Kit Natal</dt>
        <dd>
          <ChatTime
            date="2026-12-11T21:00:00Z"
            format="day-time"
            timeZone={timeZone}
            className="text-sm text-foreground"
          />
        </dd>
        <dt className="text-muted-foreground">Fim do cupom NATAL10</dt>
        <dd>
          <ChatTime
            date="2026-12-24"
            format="day"
            timeZone={timeZone}
            className="text-sm text-foreground"
          />
        </dd>
      </dl>
    </div>
  )
}
