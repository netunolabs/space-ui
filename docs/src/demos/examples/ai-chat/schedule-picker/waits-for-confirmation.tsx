import { IconBrandInstagram } from "@tabler/icons-react"
import { useEffect, useRef, useState } from "react"

import { formatDay } from "@/components/ui/ai-chat/chat-format"
import {
  SchedulePost,
  type ScheduleValue,
} from "@/components/ui/ai-chat/schedule-post"

const suggestions = [
  {
    date: "2026-12-12",
    time: "11:00",
    reason: "sábado de compras",
    activity: 0.9,
  },
  {
    date: "2026-12-13",
    time: "20:00",
    reason: "domingo à noite",
    activity: 0.7,
  },
]

export default function SchedulePickerWaitsForConfirmation() {
  const [open, setOpen] = useState(false)
  const [scheduling, setScheduling] = useState(false)
  const [scheduled, setScheduled] = useState<ScheduleValue>()
  const confirming = useRef(false)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const schedule = (value: ScheduleValue) => {
    confirming.current = true
    setScheduling(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      confirming.current = false
      setScheduled(value)
      setScheduling(false)
      setOpen(false)
    }, 1000)
  }

  return (
    <div className="flex w-full max-w-sm items-center gap-3 rounded-xl border border-border bg-card p-2.5 text-sm">
      <IconBrandInstagram
        aria-hidden="true"
        stroke={1.75}
        className="size-4 shrink-0 text-muted-foreground"
      />
      <div className="grid min-w-0 flex-1">
        <span className="truncate">Reels: 3 presentes até R$ 100</span>
        <span className="text-xs text-muted-foreground">
          {scheduled
            ? `Agendado para ${formatDay(scheduled.date)}, ${scheduled.time}`
            : "Rascunho"}
        </span>
      </div>
      <SchedulePost
        now="2026-12-10T14:32:00-03:00"
        suggestions={suggestions}
        triggerLabel={scheduled ? "Mudar horário" : "Agendar"}
        submitLabel={scheduled ? "Salvar horário" : "Agendar"}
        defaultValue={scheduled}
        open={open}
        onOpenChange={(next) => {
          if (next || !confirming.current) setOpen(next)
        }}
        scheduling={scheduling}
        onSchedule={schedule}
      />
    </div>
  )
}
