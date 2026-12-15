import { IconMicrophone, IconMovie, IconSparkles } from "@tabler/icons-react"
import { useState } from "react"

import {
  ChatTime,
  Duration,
  ElapsedTime,
} from "@/components/ui/ai-chat/chat-time"

const sentAt = "2026-12-10T14:31:00-03:00"

const line = "flex items-center gap-2 text-muted-foreground"
const glyph = "size-4 shrink-0 text-icon"

export default function ChatTimeDemo() {
  const [videoStartedAt] = useState(() => Date.now() - 17_000)

  return (
    <div className="grid w-full max-w-md gap-4 text-sm">
      <div className="grid justify-items-end gap-1">
        <p className="max-w-80 rounded-2xl bg-state-active px-3.5 py-2">
          Cria 3 legendas para o carrossel do Kit Natal da @lumicosmeticos.
        </p>
        <ChatTime date={sentAt} />
      </div>
      <p className={line}>
        <IconSparkles aria-hidden="true" stroke={1.75} className={glyph} />
        <span>
          Pensou por <Duration seconds={4} />
        </span>
      </p>
      <p className={line}>
        <IconMicrophone aria-hidden="true" stroke={1.75} className={glyph} />
        <span>Mensagem de voz</span>
        <Duration
          seconds={725}
          format="clock"
          className="text-xs text-faint-foreground"
        />
      </p>
      <p className={line}>
        <IconMovie aria-hidden="true" stroke={1.75} className={glyph} />
        <span>Gerando o vídeo do Kit Natal para os Reels</span>
        <ElapsedTime
          startedAt={videoStartedAt}
          className="text-faint-foreground"
        />
      </p>
    </div>
  )
}
