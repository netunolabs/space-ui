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
    reason: "seu público mais ativo",
    activity: 1,
  },
  {
    date: "2026-12-12",
    time: "10:00",
    reason: "bom alcance no fim de semana",
    activity: 0.78,
  },
  {
    date: "2026-12-13",
    time: "19:30",
    reason: "muitos salvamentos à noite",
    activity: 0.64,
  },
]

const conflicts = [
  { date: "2026-12-11", time: "18:30", label: "Reels do Kit Natal" },
]

export default function SchedulePickerDemo() {
  const [value, setValue] = useState<ScheduleValue | null>(suggestions[0])
  const [scheduled, setScheduled] = useState(false)
  const shown = useRef<HTMLDivElement>(null)
  const moveFocus = useRef(false)

  // O seletor e o cartão se trocam com o foco dentro: ele vai para o que entrou.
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
        title="Carrossel do Kit Natal"
        icon={IconBrandInstagram}
        image={{
          src: "/scenery/kanab-canyon.jpg",
          alt: "Cânion de pedra vermelha ao entardecer",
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
