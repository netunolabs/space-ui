import { cn } from "cn"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from "@/components/ui/meter"

const LIMIT = 30
const ALERT_AT = 80

export default function MeterAlertThreshold() {
  const [scheduled, setScheduled] = useState(20)
  const left = LIMIT - scheduled
  const nearLimit = (scheduled / LIMIT) * 100 >= ALERT_AT

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Meter value={scheduled} max={LIMIT}>
        <MeterLabel>Posts scheduled this month</MeterLabel>
        <MeterValue />
        <MeterTrack>
          <MeterIndicator alertAt={ALERT_AT} />
        </MeterTrack>
      </Meter>
      <p
        role="status"
        className={cn(
          "text-sm",
          nearLimit ? "text-status-danger-text" : "text-muted-foreground",
        )}
      >
        {left === 0
          ? "You used every post on your plan this month."
          : `${nearLimit ? "Only " : ""}${left} posts left this month.`}
      </p>
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          disabled={scheduled === LIMIT}
          focusableWhenDisabled
          onClick={() => setScheduled((count) => Math.min(count + 2, LIMIT))}
        >
          Schedule 2 posts
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setScheduled(20)}>
          Reset
        </Button>
      </div>
    </div>
  )
}
