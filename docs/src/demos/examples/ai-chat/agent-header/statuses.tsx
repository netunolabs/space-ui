import { useState } from "react"

import {
  AgentHeader,
  type AgentStatus,
} from "@/components/ui/ai-chat/agent-header"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

const options: { value: AgentStatus; label: string }[] = [
  { value: "idle", label: "Stopped" },
  { value: "working", label: "Working" },
  { value: "waiting", label: "Waiting" },
  { value: "failed", label: "Failed" },
  { value: "disconnected", label: "No account" },
]

export default function AgentHeaderStatuses() {
  const [status, setStatus] = useState<AgentStatus>("working")

  return (
    <div className="grid w-full max-w-xl gap-3">
      <SegmentedControl<AgentStatus>
        aria-label="Agent status"
        size="compact"
        value={status}
        onValueChange={(next) => next && setStatus(next)}
      >
        {options.map((option) => (
          <SegmentedControlItem key={option.value} value={option.value}>
            {option.label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
      <div className="overflow-hidden rounded-xl ring-1 ring-border">
        <AgentHeader
          agent={{ name: "Reports", hue: "uranus" }}
          status={status}
          title="November close"
          className="border-b-0"
        />
      </div>
    </div>
  )
}
