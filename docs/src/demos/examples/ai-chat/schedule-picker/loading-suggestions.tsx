import { useEffect, useState } from "react"

import { formatDay } from "@/components/ui/ai-chat/chat-format"
import {
  SchedulePicker,
  type ScheduleSuggestion,
  type ScheduleValue,
} from "@/components/ui/ai-chat/schedule-post"
import { Button } from "@/components/ui/button"

const quietHours: ScheduleSuggestion[] = [
  {
    date: "2026-12-11",
    time: "02:00",
    reason: "fewer purchases overnight",
    activity: 0.08,
  },
  {
    date: "2026-12-12",
    time: "04:30",
    reason: "the ad barely runs",
    activity: 0.05,
  },
]

export default function SchedulePickerLoadingSuggestions() {
  const [loading, setLoading] = useState(true)
  const [pausedAt, setPausedAt] = useState<ScheduleValue>()

  useEffect(() => {
    if (!loading) return
    const reply = window.setTimeout(() => setLoading(false), 2500)
    return () => window.clearTimeout(reply)
  }, [loading])

  return (
    <div className="flex flex-col items-center gap-3">
      <SchedulePicker
        label="Schedule the campaign pause"
        submitLabel="Pause at this time"
        now="2026-12-10T14:32:00-03:00"
        loadingSuggestions={loading}
        suggestions={quietHours}
        onSchedule={setPausedAt}
      />
      <Button variant="quiet" size="compact" onClick={() => setLoading(true)}>
        Fetch suggestions again
      </Button>
      <p role="status" className="text-[13px] text-muted-foreground">
        {pausedAt &&
          `The Holiday 2026 campaign pauses on ${formatDay(pausedAt.date)}, at ${pausedAt.time}.`}
      </p>
    </div>
  )
}
