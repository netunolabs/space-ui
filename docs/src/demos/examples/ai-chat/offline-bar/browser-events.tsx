import { useSyncExternalStore } from "react"

import {
  AgentHeader,
  type AgentProfile,
} from "@/components/ui/ai-chat/agent-header"
import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { OfflineBanner } from "@/components/ui/ai-chat/offline-banner"

const agent: AgentProfile = {
  name: "Community manager",
  hue: "uranus",
  description: "I reply to Lumi's comments and messages on Instagram.",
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
            I replied to the 21 comments on the Holiday Kit carousel. Three
            asked about delivery time and I sent the link to the shipping page.
          </p>
        </AgentMessage>
      </div>
    </div>
  )
}
