import { IconSparkles, IconUser } from "@tabler/icons-react"

import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"
import type { Audience } from "~/layout/audience"

type AudienceToggleProps = {
  value: Audience
  onChange: (next: Audience) => void
}

export function AudienceToggle({ value, onChange }: AudienceToggleProps) {
  return (
    <SegmentedControl<Audience>
      aria-label="Show the page for"
      value={value}
      onValueChange={(next) => next && onChange(next)}
    >
      <SegmentedControlItem value="human" className="cursor-pointer">
        <IconUser aria-hidden="true" />
        <span className="max-sm:sr-only">Human</span>
      </SegmentedControlItem>
      <SegmentedControlItem value="agent" className="cursor-pointer">
        <IconSparkles aria-hidden="true" />
        <span className="max-sm:sr-only">AI</span>
      </SegmentedControlItem>
    </SegmentedControl>
  )
}
