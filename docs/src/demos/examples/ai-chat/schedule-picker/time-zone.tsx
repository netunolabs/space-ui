import { useState } from "react"

import {
  SchedulePicker,
  type ScheduleValue,
} from "@/components/ui/ai-chat/schedule-post"

const booked = [
  { date: "2026-12-11", time: "19:00", label: "Chiado store carousel" },
  { date: "2026-12-12", time: "12:00", label: "Holiday brunch Reel" },
]

export default function SchedulePickerTimeZone() {
  const [value, setValue] = useState<ScheduleValue | null>({
    date: "2026-12-11",
    time: "",
  })
  const [done, setDone] = useState("")

  return (
    <div className="grid justify-items-center gap-3">
      <SchedulePicker
        now="2026-12-10T17:32:00Z"
        timeZone="Europe/Lisbon"
        timeZoneLabel="Lisbon time"
        suggestions={[
          {
            date: "2026-12-11",
            time: "13:00",
            reason: "lunchtime in Lisbon",
            activity: 0.74,
          },
        ]}
        conflicts={booked}
        value={value}
        onValueChange={setValue}
        onSchedule={(slot) =>
          setDone(`Lisbon store post set for ${slot.time}, local time.`)
        }
      />
      <p role="status" className="text-[13px] text-muted-foreground">
        {done}
      </p>
    </div>
  )
}
