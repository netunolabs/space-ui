import { useState } from "react"

import {
  type FlowPhase,
  MultiAgentFlow,
} from "@/components/ui/ai-chat/multi-agent-flow"

const research = { name: "Topic research", hue: "saturn" } as const
const writer = { name: "Community manager", hue: "uranus" } as const
const reviewer = { name: "Copy editor", hue: "aurora" } as const
const paidMedia = { name: "Paid media", hue: "tide" } as const

function launchPhases(captionsStartedAt: number): FlowPhase[] {
  return [
    {
      id: "search",
      title: "Research",
      tasks: [
        {
          agent: research,
          text: "mapped the Serum C audience",
          status: "done",
          duration: 38,
        },
        {
          agent: research,
          text: "compared 3 competitor launches",
          status: "done",
          duration: 41,
        },
      ],
    },
    {
      id: "copy",
      title: "Copy",
      tasks: [
        {
          agent: writer,
          text: "wrote the Reels script",
          status: "done",
          duration: 54,
        },
        {
          agent: reviewer,
          text: "writing 4 captions",
          status: "running",
          startedAt: captionsStartedAt,
        },
        { agent: reviewer, text: "review the ads", status: "queued" },
      ],
    },
    {
      id: "media",
      title: "Media",
      tasks: [
        { agent: paidMedia, text: "build 3 ad sets", status: "queued" },
        {
          agent: paidMedia,
          text: "split $9,000.00 across the ad sets",
          status: "queued",
        },
      ],
    },
  ]
}

export default function MultiAgentFlowDemo() {
  const [startedAt] = useState(() => Date.now() - 233_000)
  const [phases] = useState(() => launchPhases(Date.now() - 47_000))

  return (
    <MultiAgentFlow
      className="w-full max-w-xl"
      name="Serum C launch"
      status="running"
      startedAt={startedAt}
      phases={phases}
    />
  )
}
