import { IconBrandInstagram } from "@tabler/icons-react"
import { useEffect, useRef, useState } from "react"

import {
  ScheduledPost,
  SchedulePicker,
  type ScheduleValue,
} from "@/components/ui/ai-chat/schedule-post"

const now = "2026-12-10T14:32:00-03:00"

const suggestions = [
  {
    date: "2026-12-11",
    time: "18:00",
    reason: "your most active audience",
    activity: 1,
  },
  {
    date: "2026-12-12",
    time: "10:00",
    reason: "good reach on weekends",
    activity: 0.78,
  },
  {
    date: "2026-12-13",
    time: "19:30",
    reason: "lots of saves at night",
    activity: 0.64,
  },
]

const conflicts = [
  { date: "2026-12-11", time: "18:30", label: "Holiday Kit Reels" },
]

export default function SchedulePickerDemo() {
  const [value, setValue] = useState<ScheduleValue | null>(suggestions[0])
  const [scheduled, setScheduled] = useState(false)
  const shown = useRef<HTMLDivElement>(null)
  const moveFocus = useRef(false)

  // The picker and the card swap with the focus inside: it goes to the one that came in.
  useEffect(() => {
    if (moveFocus.current) shown.current?.focus()
    moveFocus.current = false
  }, [scheduled])

  const show = (next: boolean) => {
    moveFocus.current = true
    setScheduled(next)
  }

  if (scheduled && value)
    return (
      <ScheduledPost
        ref={shown}
        tabIndex={-1}
        value={value}
        title="Holiday Kit carousel"
        icon={IconBrandInstagram}
        image={{
          src: "/scenery/kanab-canyon.jpg",
          alt: "Red rock canyon at sunset",
        }}
        onEdit={() => show(false)}
        onCancel={() => {
          setValue(null)
          show(false)
        }}
        className="w-full max-w-xs outline-none"
      />
    )

  return (
    <div ref={shown} tabIndex={-1} className="outline-none">
      <SchedulePicker
        now={now}
        suggestions={suggestions}
        conflicts={conflicts}
        value={value}
        onValueChange={setValue}
        onSchedule={() => show(true)}
      />
    </div>
  )
}
