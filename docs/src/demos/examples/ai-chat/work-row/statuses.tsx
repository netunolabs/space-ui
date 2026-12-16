import { IconCalendarTime } from "@tabler/icons-react"
import { useState } from "react"

import {
  WorkRow,
  WorkRowLines,
  type WorkRowStatus,
} from "@/components/ui/ai-chat/work-row"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

const statuses: { value: WorkRowStatus; label: string }[] = [
  { value: "running", label: "Running" },
  { value: "done", label: "Done" },
  { value: "error", label: "With an error" },
  { value: "stopped", label: "Stopped" },
]

export default function WorkRowStatuses() {
  const [status, setStatus] = useState<WorkRowStatus>("running")
  const [startedAt, setStartedAt] = useState(() => Date.now())

  const choose = (next: WorkRowStatus) => {
    if (next === "running") setStartedAt(Date.now())
    setStatus(next)
  }

  return (
    <div className="grid w-full max-w-xl justify-items-start gap-4">
      <SegmentedControl
        aria-label="Step status"
        value={status}
        onValueChange={(next) => next && choose(next)}
      >
        {statuses.map((item) => (
          <SegmentedControlItem key={item.value} value={item.value}>
            {item.label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
      <WorkRow
        className="w-full"
        icon={IconCalendarTime}
        verb={{ running: "Scheduling", done: "Scheduled", failed: "Schedule" }}
        object="the Night routine Reel for Thu, Dec 18"
        status={status}
        startedAt={startedAt}
        duration={4}
      >
        {status === "error" && (
          <WorkRowLines>
            <p>
              Instagram declined the time: the account already has two Reels set
              for Thursday at 19:00.
            </p>
          </WorkRowLines>
        )}
      </WorkRow>
    </div>
  )
}
