import { useId, useRef, useState } from "react"

import {
  AudioChip,
  AudioLimitNotice,
} from "@/components/ui/ai-chat/audio-attachment"
import { formatClock } from "@/components/ui/ai-chat/chat-format"
import { Button } from "@/components/ui/button"

const LIMIT_MINUTES = 5
const LIMIT = LIMIT_MINUTES * 60
const meeting = {
  name: "reuniao-de-briefing.m4a",
  duration: 754,
  peaks: [
    0.5, 0.6, 0.4, 0.7, 0.5, 0.6, 0.8, 0.5, 0.4, 0.6, 0.5, 0.7, 0.4, 0.6, 0.5,
    0.3, 0.6, 0.7, 0.5, 0.4,
  ],
}

export default function AudioAttachmentOverLimit() {
  const [duration, setDuration] = useState<number | null>(meeting.duration)
  const [sent, setSent] = useState("")
  const noticeId = useId()
  const sendButton = useRef<HTMLButtonElement>(null)
  const tooLong = duration !== null && duration > LIMIT

  const send = () => {
    if (duration === null) return
    setSent(`Enviado: ${meeting.name}, ${formatClock(duration)}`)
    setDuration(null)
  }

  const changeAudio = (seconds: number | null) => {
    setDuration(seconds)
    sendButton.current?.focus()
  }

  const attachAgain = () => {
    setSent("")
    changeAudio(meeting.duration)
  }

  return (
    <div className="flex w-full max-w-lg flex-col gap-2 rounded-xl border bg-background p-2.5">
      {duration === null ? (
        <div className="flex items-center gap-2 px-1 text-sm text-muted-foreground">
          <span role="status">{sent || "Nenhum áudio anexado"}</span>
          <Button size="compact" variant="quiet" onClick={attachAgain}>
            Anexar de novo
          </Button>
        </div>
      ) : (
        <AudioChip
          className="self-start"
          name={meeting.name}
          peaks={meeting.peaks}
          duration={duration}
          maxDuration={LIMIT}
          onRemove={() => changeAudio(null)}
        />
      )}
      {tooLong && (
        <>
          <AudioLimitNotice
            id={noticeId}
            duration={duration}
            maxDuration={LIMIT}
          />
          <Button
            size="compact"
            variant="outline"
            className="self-start"
            onClick={() => changeAudio(LIMIT)}
          >
            Manter só os {LIMIT_MINUTES} primeiros minutos
          </Button>
        </>
      )}
      <Button
        ref={sendButton}
        size="compact"
        className="self-end"
        disabled={duration === null || tooLong}
        focusableWhenDisabled
        aria-describedby={tooLong ? noticeId : undefined}
        onClick={send}
      >
        Enviar
      </Button>
    </div>
  )
}
