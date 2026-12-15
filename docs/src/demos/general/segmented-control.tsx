import { useState } from "react"

import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

const reach = { today: 2940, week: 18_420, month: 71_300 }

type Period = keyof typeof reach

export default function SegmentedControlDemo() {
  const [period, setPeriod] = useState<Period>("week")

  return (
    <div className="flex flex-col items-center gap-4">
      <SegmentedControl
        aria-label="Period"
        value={period}
        onValueChange={(next) => next && setPeriod(next)}
      >
        <SegmentedControlItem value="today">Today</SegmentedControlItem>
        <SegmentedControlItem value="week">7 days</SegmentedControlItem>
        <SegmentedControlItem value="month">30 days</SegmentedControlItem>
      </SegmentedControl>
      <p className="text-sm text-muted-foreground">
        <span className="me-1.5 text-2xl font-semibold text-foreground tabular-nums">
          {reach[period].toLocaleString("en-US")}
        </span>
        accounts reached
      </p>
    </div>
  )
}
