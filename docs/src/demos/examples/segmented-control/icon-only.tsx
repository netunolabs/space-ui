import { IconDeviceDesktop, IconDeviceMobile } from "@tabler/icons-react"
import { cn } from "cn"
import { useState } from "react"

import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

export default function SegmentedControlIconOnly() {
  const [device, setDevice] = useState("phone")

  return (
    <div className="flex flex-col items-center gap-4">
      <SegmentedControl
        aria-label="Preview size"
        value={device}
        onValueChange={(next) => next && setDevice(next)}
      >
        <SegmentedControlItem value="phone" aria-label="Phone">
          <IconDeviceMobile />
        </SegmentedControlItem>
        <SegmentedControlItem value="desktop" aria-label="Desktop">
          <IconDeviceDesktop />
        </SegmentedControlItem>
      </SegmentedControl>
      <div
        className={cn(
          "grid h-32 place-items-center rounded-lg border bg-muted text-sm text-muted-foreground",
          device === "phone" ? "w-24" : "w-72",
        )}
      >
        Landing page
      </div>
    </div>
  )
}
