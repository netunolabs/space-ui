import { useState } from "react"

import {
  type AutonomyLevel,
  AutonomyPicker,
} from "@/components/ui/ai-chat/autonomy-picker"

const summary: Record<AutonomyLevel, string> = {
  ask: "Nothing goes out without your OK.",
  reply: "Replies to comments right away; posts and budget wait for you.",
  solo: "Publishes and adjusts the budget up to $300.00 a day.",
}

export default function AutonomyPickerDailyLimit() {
  const [level, setLevel] = useState<AutonomyLevel>("ask")

  return (
    <div className="flex w-full max-w-md items-center justify-between gap-3 rounded-xl border border-border px-3 py-2">
      <p className="text-sm text-muted-foreground">{summary[level]}</p>
      <AutonomyPicker
        onValueChange={setLevel}
        agentName="Paid media"
        dailyLimit={300}
      />
    </div>
  )
}
