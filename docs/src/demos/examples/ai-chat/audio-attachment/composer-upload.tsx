import { useEffect, useRef, useState } from "react"

import {
  AudioChip,
  type AudioChipStatus,
} from "@/components/ui/ai-chat/audio-attachment"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

type Upload = {
  id: string
  name: string
  status: AudioChipStatus
  progress: number
  duration: number
  peaks: number[]
}

const picked: Upload[] = [
  {
    id: "message",
    name: "carla-message.m4a",
    status: "uploading",
    progress: 0,
    duration: 42,
    peaks: [
      0.4, 0.8, 0.5, 1, 0.6, 0.3, 0.7, 0.9, 0.5, 0.2, 0.6, 0.8, 0.4, 0.7, 0.3,
      0.5, 0.9, 0.6, 0.4, 0.2,
    ],
  },
  {
    id: "jingle",
    name: "holiday-jingle.mp3",
    status: "failed",
    progress: 0,
    duration: 28,
    peaks: [
      0.9, 0.7, 0.9, 0.6, 1, 0.8, 0.9, 0.7, 1, 0.6, 0.8, 0.9, 0.7, 1, 0.8, 0.6,
      0.9, 0.7, 0.8, 0.5,
    ],
  },
]

/* Fakes the upload; in the app, the progress comes from the real upload. */
const advance = (upload: Upload): Upload => {
  if (upload.status !== "uploading") return upload
  const progress = Math.min(upload.progress + 20, 100)
  return { ...upload, progress, status: progress < 100 ? "uploading" : "ready" }
}

export default function AudioAttachmentComposerUpload() {
  const [uploads, setUploads] = useState(picked)
  const composer = useRef<HTMLTextAreaElement>(null)
  const uploading = uploads.some((upload) => upload.status === "uploading")

  useEffect(() => {
    if (!uploading) return
    const tick = window.setInterval(
      () => setUploads((list) => list.map(advance)),
      400,
    )
    return () => window.clearInterval(tick)
  }, [uploading])

  const retry = (id: string) =>
    setUploads((list) =>
      list.map((upload) =>
        upload.id === id
          ? { ...upload, status: "uploading", progress: 0 }
          : upload,
      ),
    )

  const remove = (id: string) => {
    setUploads((list) => list.filter((upload) => upload.id !== id))
    composer.current?.focus()
  }

  const attachAgain = () => {
    setUploads(picked)
    composer.current?.focus()
  }

  return (
    <div className="flex w-full max-w-lg flex-col gap-2 rounded-xl border bg-background p-2.5">
      <div className="flex flex-wrap gap-2 empty:hidden">
        {uploads.map(({ id, ...upload }) => (
          <AudioChip
            key={id}
            {...upload}
            onRetry={() => retry(id)}
            onRemove={() => remove(id)}
          />
        ))}
      </div>
      <Textarea
        ref={composer}
        rows={2}
        aria-label="Message to the Community manager"
        placeholder="Ask for something about the audio files…"
      />
      {uploads.length === 0 && (
        <Button
          size="compact"
          variant="quiet"
          className="self-start"
          onClick={attachAgain}
        >
          Attach the audio files again
        </Button>
      )}
    </div>
  )
}
