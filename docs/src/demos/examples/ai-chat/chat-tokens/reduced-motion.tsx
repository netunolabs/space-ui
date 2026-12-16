import { useId, useState } from "react"

import { StatusDot } from "@/components/ui/ai-chat/status-dot"
import { WorkingIndicator } from "@/components/ui/ai-chat/working-indicator"
import { Switch } from "@/components/ui/switch"

export default function ChatTokensReducedMotion() {
  const [calm, setCalm] = useState(false)
  const motionSwitch = useId()

  return (
    <div className="grid w-full max-w-sm gap-3 text-sm">
      <label htmlFor={motionSwitch} className="flex items-center gap-2">
        <Switch id={motionSwitch} checked={calm} onCheckedChange={setCalm} />
        Reduce motion in this app
      </label>
      <div
        data-motion={calm ? "reduce" : undefined}
        className="grid gap-1 rounded-xl bg-surface-recessed p-2"
      >
        <p className="flex items-center gap-2 px-2 font-medium">
          <StatusDot tone="info" pulse />
          Paid media
        </p>
        <WorkingIndicator label="Comparing the 6 Holiday Kit creatives…" />
      </div>
    </div>
  )
}
