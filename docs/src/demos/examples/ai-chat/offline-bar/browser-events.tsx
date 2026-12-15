import { useSyncExternalStore } from "react"

import {
  AgentHeader,
  type AgentProfile,
} from "@/components/ui/ai-chat/agent-header"
import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { OfflineBanner } from "@/components/ui/ai-chat/offline-banner"

const agent: AgentProfile = {
  name: "Community manager",
  hue: "netuno",
  description: "Respondo os comentários e as mensagens da Lumi no Instagram.",
}

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange)
  window.addEventListener("offline", onChange)
  return () => {
    window.removeEventListener("online", onChange)
    window.removeEventListener("offline", onChange)
  }
}

function useOnline() {
  return useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  )
}

export default function OfflineBarBrowserEvents() {
  const online = useOnline()

  return (
    <div className="w-full max-w-xl overflow-hidden rounded-xl bg-background ring-1 ring-border">
      <AgentHeader agent={agent} />
      <OfflineBanner
        status={online ? "online" : "offline"}
        agentWorking={false}
      />
      <div className="p-4">
        <AgentMessage agentName="Community manager">
          <p>
            Respondi os 21 comentários do carrossel do Kit Natal. Três pediam o
            prazo de entrega e mandei o link da página de frete.
          </p>
        </AgentMessage>
      </div>
    </div>
  )
}
