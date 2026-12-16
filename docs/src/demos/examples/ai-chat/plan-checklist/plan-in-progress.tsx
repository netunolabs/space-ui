import { useState } from "react"

import {
  PlanChecklist,
  type PlanItem,
  type PlanItemStatus,
} from "@/components/ui/ai-chat/plan-checklist"
import { Button } from "@/components/ui/button"

const steps = [
  {
    id: "dates",
    text: "Read the retail dates from December 14 to 20",
    summary: "Read the retail dates",
  },
  {
    id: "ready",
    text: "Set aside the posts that are already approved",
    summary: "Set aside the approved ones",
  },
  {
    id: "captions",
    text: "Write the captions that are still missing",
    summary: "Write the captions",
  },
  {
    id: "schedule",
    text: "Schedule the 6 posts",
    summary: "Schedule the posts",
  },
]

function statusAt(index: number, current: number): PlanItemStatus {
  if (index < current) return "done"
  return index === current ? "active" : "pending"
}

export default function PlanChecklistInProgress() {
  const [current, setCurrent] = useState(0)
  const finished = current === steps.length
  const items: PlanItem[] = steps.map((step, index) => ({
    ...step,
    status: statusAt(index, current),
  }))

  return (
    <div className="flex w-full max-w-xl flex-col items-start gap-3">
      <PlanChecklist
        className="w-full"
        items={items}
        status={finished ? "done" : "running"}
        verb={{
          running: "Building the calendar",
          done: "Built the calendar",
        }}
      />
      <Button
        size="compact"
        variant="outline"
        onClick={() => setCurrent((step) => (finished ? 0 : step + 1))}
      >
        {finished ? "Build again" : "Finish step"}
      </Button>
    </div>
  )
}
