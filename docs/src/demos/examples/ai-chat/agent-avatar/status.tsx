import { useState } from "react"

import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import type { StatusTone } from "@/components/ui/ai-chat/status-dot"
import { Button } from "@/components/ui/button"

type Moment = { tone: StatusTone; text: string; working?: boolean }

const moments: Moment[] = [
  { tone: "neutral", text: "No tasks since yesterday" },
  { tone: "info", text: "Reading the comments on the Reel", working: true },
  { tone: "warning", text: "Waiting for you to approve 12 replies" },
  { tone: "success", text: "Replied to 38 comments" },
  { tone: "danger", text: "Lost access to Instagram" },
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
        Next status
      </Button>
    </div>
  )
}
