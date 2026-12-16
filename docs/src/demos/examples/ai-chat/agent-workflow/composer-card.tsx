import { useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import {
  type FlowPhase,
  MultiAgentFlowCard,
} from "@/components/ui/ai-chat/multi-agent-flow"

const creative = { name: "Creatives", hue: "aurora" } as const
const community = { name: "Community manager", hue: "uranus" } as const
const media = { name: "Paid media", hue: "tide" } as const

function christmasCampaign(bannerStartedAt: number): FlowPhase[] {
  return [
    {
      id: "briefing",
      title: "Briefing",
      tasks: [
        {
          agent: community,
          text: "summed up what sold in 2025",
          status: "done",
          duration: 46,
        },
      ],
    },
    {
      id: "creatives",
      title: "Creatives",
      tasks: [
        {
          agent: creative,
          text: "designed the Holiday Kit carousel",
          status: "done",
          duration: 128,
        },
        {
          agent: creative,
          text: "generating 3 banners for Stories",
          status: "running",
          startedAt: bannerStartedAt,
        },
      ],
    },
    {
      id: "publishing",
      title: "Publishing",
      tasks: [
        {
          agent: media,
          text: "set up the campaign on Meta Ads",
          status: "queued",
        },
        { agent: community, text: "schedule the posts", status: "queued" },
      ],
    },
  ]
}

export default function AgentWorkflowComposerCard() {
  const [startedAt] = useState(() => Date.now() - 251_000)
  const [phases] = useState(() => christmasCampaign(Date.now() - 64_000))

  return (
    <div className="grid w-full max-w-xl gap-2">
      <MultiAgentFlowCard
        name="Holiday campaign"
        phases={phases}
        startedAt={startedAt}
      />
      <Composer
        label="Message to Paid media"
        placeholder="Ask for something while the workflow runs"
      />
    </div>
  )
}
