import { IconPlayerPause, IconPlayerPlay } from "@tabler/icons-react"
import { useState } from "react"

import { StatusDot } from "@/components/ui/ai-chat/status-dot"
import { Button } from "@/components/ui/button"

export default function StatusDotPulse() {
  const [running, setRunning] = useState(true)

  return (
    <div className="flex w-full max-w-md items-center justify-between gap-3 rounded-xl border border-border px-3.5 py-3 text-sm">
      <div className="min-w-0">
        <p className="font-medium">Remarketing do Kit Natal</p>
        <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-muted-foreground">
          <StatusDot tone={running ? "info" : "neutral"} pulse={running} />
          {running ? "Veiculando, R$ 120 por dia" : "Pausada por você"}
        </p>
      </div>
      <Button
        size="compact"
        variant="outline"
        onClick={() => setRunning((current) => !current)}
      >
        {running ? (
          <IconPlayerPause aria-hidden="true" />
        ) : (
          <IconPlayerPlay aria-hidden="true" />
        )}
        <span>{running ? "Pausar" : "Retomar"}</span>
      </Button>
    </div>
  )
}
