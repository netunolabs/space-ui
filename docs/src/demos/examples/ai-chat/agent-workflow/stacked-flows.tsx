import { useState } from "react"

import {
  MultiAgentFlowCard,
  type MultiAgentFlowCardProps,
  MultiAgentFlowStack,
} from "@/components/ui/ai-chat/multi-agent-flow"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

const reports = { name: "Reports", hue: "saturn" } as const
const creative = { name: "Creatives", hue: "aurora" } as const
const media = { name: "Paid media", hue: "tide" } as const

function runningFlows(now: number): MultiAgentFlowCardProps[] {
  return [
    {
      name: "November report",
      startedAt: now - 186_000,
      phases: [
        {
          id: "collection",
          title: "Collection",
          tasks: [
            {
              agent: reports,
              text: "read the Instagram metrics",
              status: "done",
              duration: 34,
            },
            {
              agent: reports,
              text: "reading the Meta Ads metrics",
              status: "running",
              startedAt: now - 21_000,
            },
          ],
        },
        {
          id: "text",
          title: "Text",
          tasks: [
            { agent: reports, text: "write the summary", status: "queued" },
          ],
        },
      ],
    },
    {
      name: "New Year window display",
      startedAt: now - 75_000,
      phases: [
        {
          id: "photos",
          title: "Photos",
          tasks: [
            {
              agent: creative,
              text: "editing 8 window display photos",
              status: "running",
              startedAt: now - 75_000,
            },
          ],
        },
        {
          id: "ad",
          title: "Ad",
          tasks: [
            {
              agent: media,
              text: "set up the catalog ad",
              status: "queued",
            },
          ],
        },
      ],
    },
  ]
}

export default function AgentWorkflowStackedFlows() {
  const [flows] = useState(() => runningFlows(Date.now()))
  const [open, setOpen] = useState(false)

  return (
    <div className="w-full max-w-xl">
      <MultiAgentFlowStack flows={flows} onShowAll={() => setOpen(true)} />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Workflows in progress</DialogTitle>
          </DialogHeader>
          <div className="grid gap-2">
            {flows.map((flow) => (
              <MultiAgentFlowCard key={flow.name} {...flow} />
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
