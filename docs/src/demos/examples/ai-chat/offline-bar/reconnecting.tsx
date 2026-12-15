import { useEffect, useRef, useState } from "react"

import {
  AgentHeader,
  type AgentProfile,
} from "@/components/ui/ai-chat/agent-header"
import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { OfflineBanner } from "@/components/ui/ai-chat/offline-banner"

const analyst: AgentProfile = {
  name: "Analista",
  hue: "saturno",
  description: "Leio as métricas da Lumi e explico o que mudou na semana.",
}

export default function OfflineBarReconnecting() {
  const [droppedAt] = useState(() => Date.now() - 2 * 60_000)
  const [attempt, setAttempt] = useState(3)
  const [trying, setTrying] = useState(false)
  const attemptTimer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(attemptTimer.current), [])

  const tryNow = () => {
    setAttempt((count) => count + 1)
    setTrying(true)
    attemptTimer.current = window.setTimeout(() => setTrying(false), 2000)
  }

  return (
    <div className="w-full max-w-xl overflow-hidden rounded-xl bg-background ring-1 ring-border">
      <AgentHeader agent={analyst} status="working" />
      <OfflineBanner
        status="reconnecting"
        attempt={attempt}
        retrying={trying}
        offlineSince={droppedAt}
        onRetry={tryNow}
      />
      <div className="p-4">
        <AgentMessage agentName="Analista" streaming>
          <p>
            Estou comparando o alcance dos Reels com o dos carrosséis nas
            últimas 4 semanas.
          </p>
        </AgentMessage>
      </div>
    </div>
  )
}
