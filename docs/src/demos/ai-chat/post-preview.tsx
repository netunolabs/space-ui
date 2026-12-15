import { useState } from "react"

import { formatDayTime } from "@/components/ui/ai-chat/chat-format"
import type { MediaItem } from "@/components/ui/ai-chat/image-viewer"
import { PostPreview } from "@/components/ui/ai-chat/post-preview"
import { SchedulePicker } from "@/components/ui/ai-chat/schedule-post"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"

const now = "2026-12-10T14:32:00-03:00"

const carousel: MediaItem[] = [
  {
    src: "/scenery/kanab-canyon.jpg",
    alt: "Cânion com torres de pedra na névoa e um riacho entre as rochas",
  },
  {
    src: "/scenery/zoroaster-peak.jpg",
    alt: "Cânion em tons quentes, com um rio ao fundo",
  },
  {
    src: "/scenery/natural-arch.jpg",
    alt: "Arco de rocha à beira de um mar azul",
  },
]

const suggestions = [
  {
    date: "2026-12-11",
    time: "18:00",
    reason: "seu público mais ativo",
    activity: 0.92,
  },
  {
    date: "2026-12-12",
    time: "10:30",
    reason: "sábado de manhã",
    activity: 0.71,
  },
  {
    date: "2026-12-13",
    time: "19:00",
    reason: "domingo à noite",
    activity: 0.64,
  },
]

export default function PostPreviewDemo() {
  const [slot, setSlot] = useState({ date: "2026-12-11", time: "18:00" })
  const [rescheduling, setRescheduling] = useState(false)
  const scheduledAt = `${slot.date}T${slot.time}:00-03:00`

  return (
    <>
      <PostPreview
        handle="lumicosmeticos"
        media={carousel}
        defaultCaption="Presente que cuida de quem você ama. Kit Natal Lumi com entrega em 2 dias úteis. #presentedenatal #skincare"
        status="scheduled"
        scheduledAt={scheduledAt}
        bestTime="sex, 18h"
        note={`Sai ${formatDayTime(scheduledAt)} (horário de Brasília).`}
        now={now}
        onSchedule={() => setRescheduling(true)}
      />
      <Dialog open={rescheduling} onOpenChange={setRescheduling}>
        <DialogContent
          showCloseButton={false}
          className="w-fit border-0 bg-transparent p-0 shadow-none"
        >
          <DialogTitle className="sr-only">Mudar horário do post</DialogTitle>
          <SchedulePicker
            label="Mudar horário do post"
            now={now}
            suggestions={suggestions}
            defaultValue={slot}
            submitLabel="Mudar horário"
            onSchedule={(next) => {
              setSlot(next)
              setRescheduling(false)
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  )
}
