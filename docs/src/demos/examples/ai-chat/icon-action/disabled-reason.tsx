import { IconRefresh } from "@tabler/icons-react"
import { useEffect, useState } from "react"

import { CopyAction, IconAction } from "@/components/ui/ai-chat/icon-action"

const hours = "12:00, 18:00, 19:00, 20:00 and 21:00"

export default function IconActionDisabledReason() {
  const [writing, setWriting] = useState(false)
  const reply = `The best times for the Holiday Kit Reels are ${hours}.`

  useEffect(() => {
    if (!writing) return
    const done = window.setTimeout(() => setWriting(false), 2500)
    return () => window.clearTimeout(done)
  }, [writing])

  return (
    <div className="grid w-full max-w-md gap-1 text-sm">
      <p aria-busy={writing} className={writing ? "text-muted-foreground" : ""}>
        {writing ? "Writing another reply…" : reply}
      </p>
      <div className="flex items-center gap-0.5">
        <CopyAction
          size="xs"
          text={reply}
          disabledReason={writing ? "Wait for the agent to finish" : undefined}
        />
        <IconAction
          size="xs"
          label="Try again"
          icon={IconRefresh}
          disabledReason={writing ? "Wait for the agent to finish" : undefined}
          onClick={() => setWriting(true)}
        />
      </div>
    </div>
  )
}
