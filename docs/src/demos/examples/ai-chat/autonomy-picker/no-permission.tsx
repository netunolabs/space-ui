import { useState } from "react"

import { AutonomyPicker } from "@/components/ui/ai-chat/autonomy-picker"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

type Role = "admin" | "editor"

export default function AutonomyPickerNoPermission() {
  const [role, setRole] = useState<Role>("editor")

  return (
    <div className="flex w-full max-w-md items-center justify-between gap-3">
      <SegmentedControl
        size="compact"
        aria-label="View as"
        value={role}
        onValueChange={(next) => next && setRole(next)}
      >
        <SegmentedControlItem value="editor">Editor</SegmentedControlItem>
        <SegmentedControlItem value="admin">Admin</SegmentedControlItem>
      </SegmentedControl>
      <AutonomyPicker
        defaultValue="reply"
        agentName="Paid media"
        disabledReason={
          role === "editor"
            ? "Only Lumi admins can change the autonomy"
            : undefined
        }
      />
    </div>
  )
}
