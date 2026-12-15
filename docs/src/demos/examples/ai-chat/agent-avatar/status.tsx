import { useState } from "react"

import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import type { StatusTone } from "@/components/ui/ai-chat/status-dot"
import { Button } from "@/components/ui/button"

type Moment = { tone: StatusTone; text: string; working?: boolean }

const moments: Moment[] = [
  { tone: "neutral", text: "Sem tarefas desde ontem" },
  { tone: "info", text: "Lendo os comentários do Reels", working: true },
  { tone: "warning", text: "Espera você aprovar 12 respostas" },
  { tone: "success", text: "Respondeu 38 comentários" },
  { tone: "danger", text: "Perdeu o acesso ao Instagram" },
]

export default function AgentAvatarStatus() {
  const [index, setIndex] = useState(1)
  const moment = moments[index]

  return (
    <div className="flex w-full max-w-md items-center gap-3 rounded-xl bg-surface-raised p-3 text-sm [--agent-avatar-ring:var(--surface-raised)]">
      <AgentAvatar
        hue="aurora"
        size={32}
        status={moment.tone}
        pulse={moment.working}
      />
      <div className="min-w-0 flex-1">
        <p className="font-medium">Community manager</p>
        <p className="truncate text-muted-foreground">{moment.text}</p>
      </div>
      <Button
        size="compact"
        variant="outline"
        onClick={() => setIndex((current) => (current + 1) % moments.length)}
      >
        Próximo estado
      </Button>
    </div>
  )
}
