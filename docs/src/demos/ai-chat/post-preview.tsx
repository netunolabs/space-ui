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
    alt: "Canyon with stone towers in the mist and a stream between the rocks",
  },
  {
    src: "/scenery/zoroaster-peak.jpg",
    alt: "Canyon in warm tones, with a river in the background",
  },
  {
    src: "/scenery/natural-arch.jpg",
    alt: "Rock arch beside a blue sea",
  },
]

const suggestions = [
  {
    date: "2026-12-11",
    time: "18:00",
    reason: "your most active audience",
    activity: 0.92,
  },
  {
    date: "2026-12-12",
    time: "10:30",
    reason: "Saturday morning",
    activity: 0.71,
  },
  {
    date: "2026-12-13",
    time: "19:00",
    reason: "Sunday night",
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
        handle="lumicosmetics"
        media={carousel}
        defaultCaption="A gift that cares for those you love. Lumi Holiday Kit, arriving in 2 business days. #holidaygift #skincare"
        status="scheduled"
        scheduledAt={scheduledAt}
        bestTime="Fri, 18:00"
        note={`Goes out ${formatDayTime(scheduledAt)} (Brasília time).`}
        now={now}
        onSchedule={() => setRescheduling(true)}
      />
      <Dialog open={rescheduling} onOpenChange={setRescheduling}>
        <DialogContent
          showCloseButton={false}
          className="w-fit border-0 bg-transparent p-0 shadow-none"
        >
          <DialogTitle className="sr-only">Change post time</DialogTitle>
          <SchedulePicker
            label="Change post time"
            now={now}
            suggestions={suggestions}
            defaultValue={slot}
            submitLabel="Change time"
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
