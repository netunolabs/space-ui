import { IconBrandGoogle, IconBrandInstagram } from "@tabler/icons-react"
import { useState } from "react"

import {
  AgentHeader,
  type AgentProfile,
} from "@/components/ui/ai-chat/agent-header"
import { Button } from "@/components/ui/button"

const research: AgentProfile = {
  name: "Topic research",
  hue: "saturn",
  description:
    "I read searches, comments and what similar brands post, and bring you ideas with the reason behind each one.",
  can: ["Read searches and comments", "Put together the week's ideas"],
  cannot: ["Publish or schedule posts", "Reply to comments"],
  accounts: [
    { icon: IconBrandInstagram, label: "@lumicosmetics" },
    { icon: IconBrandGoogle, label: "Google Trends" },
  ],
  autonomy: "Only suggests: nothing leaves here without you",
}

export default function AgentHeaderControlledAbout() {
  const [aboutOpen, setAboutOpen] = useState(false)
  const [favorite, setFavorite] = useState(true)
  const [settingsVisits, setSettingsVisits] = useState(0)

  return (
    <div className="grid w-full max-w-xl gap-2">
      <div className="h-80 overflow-hidden rounded-xl ring-1 ring-border">
        <AgentHeader
          agent={research}
          title="December ideas"
          aboutOpen={aboutOpen}
          onAboutOpenChange={setAboutOpen}
          favorite={favorite}
          onFavoriteChange={setFavorite}
          onOpenSettings={() => setSettingsVisits((count) => count + 1)}
        />
        <div className="grid justify-items-center gap-2 p-6 text-center text-sm text-muted-foreground">
          <p>First conversation with Topic research.</p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAboutOpen(true)}
          >
            What does this agent do?
          </Button>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        {favorite ? "In favorites" : "Not in favorites"} · Settings opened{" "}
        {settingsVisits} {settingsVisits === 1 ? "time" : "times"}
      </p>
    </div>
  )
}
