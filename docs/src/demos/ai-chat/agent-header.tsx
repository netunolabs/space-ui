import { IconBrandGoogle, IconBrandMeta } from "@tabler/icons-react"
import { useState } from "react"

import {
  AgentHeader,
  type AgentProfile,
} from "@/components/ui/ai-chat/agent-header"

const paidMedia: AgentProfile = {
  name: "Paid media",
  hue: "tide",
  description:
    "I take care of your Meta Ads and Google Ads campaigns: I read the numbers, suggest budget and audience, and adjust ads.",
  can: [
    "Read campaign metrics",
    "Suggest budget and audience",
    "Pause ads, with your approval",
  ],
  cannot: ["Publish organic posts"],
  accounts: [
    { icon: IconBrandMeta, label: "Lumi Cosmetics" },
    { icon: IconBrandGoogle, label: "example.com" },
  ],
  autonomy: "Asks for approval before publishing or spending",
}

export default function AgentHeaderDemo() {
  const [title, setTitle] = useState("Holiday campaign")

  return (
    <div className="w-full max-w-xl overflow-hidden rounded-xl bg-background ring-1 ring-border">
      <AgentHeader
        agent={paidMedia}
        status="working"
        title={title}
        onTitleChange={setTitle}
        onNewConversation={() => setTitle("New conversation")}
        defaultFavorite={false}
        folded={false}
        className="border-b-0"
      />
    </div>
  )
}
