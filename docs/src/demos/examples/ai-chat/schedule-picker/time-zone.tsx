import { useState } from "react"

import {
  SchedulePicker,
  type ScheduleValue,
} from "@/components/ui/ai-chat/schedule-post"

const booked = [
  { date: "2026-12-11", time: "19:00", label: "Carrossel da loja do Chiado" },
  { date: "2026-12-12", time: "12:00", label: "Reels do brunch de Natal" },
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
        timeZoneLabel="Horário de Lisboa"
        suggestions={[
          {
            date: "2026-12-11",
            time: "13:00",
            reason: "almoço em Lisboa",
            activity: 0.74,
          },
        ]}
        conflicts={booked}
        value={value}
        onValueChange={setValue}
        onSchedule={(slot) =>
          setDone(
            `Post da loja de Lisboa marcado para ${slot.time}, hora local.`,
          )
        }
      />
      <p role="status" className="text-[13px] text-muted-foreground">
        {done}
      </p>
    </div>
  )
}
