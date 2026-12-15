import { useState } from "react"

import {
  type AutonomyLevel,
  AutonomyPicker,
} from "@/components/ui/ai-chat/autonomy-picker"

const summary: Record<AutonomyLevel, string> = {
  ask: "Nada sai sem o seu ok.",
  reply: "Responde comentários na hora; posts e verba esperam você.",
  solo: "Publica e mexe na verba até R$ 300,00 por dia.",
}

export default function AutonomyPickerDailyLimit() {
  const [level, setLevel] = useState<AutonomyLevel>("ask")

  return (
    <div className="flex w-full max-w-md items-center justify-between gap-3 rounded-xl border border-border px-3 py-2">
      <p className="text-sm text-muted-foreground">{summary[level]}</p>
      <AutonomyPicker
        onValueChange={setLevel}
        agentName="a Mídia paga"
        dailyLimit={300}
      />
    </div>
  )
}
