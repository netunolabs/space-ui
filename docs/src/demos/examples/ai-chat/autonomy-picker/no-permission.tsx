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
        aria-label="Ver como"
        value={role}
        onValueChange={(next) => next && setRole(next)}
      >
        <SegmentedControlItem value="editor">Editora</SegmentedControlItem>
        <SegmentedControlItem value="admin">
          Administradora
        </SegmentedControlItem>
      </SegmentedControl>
      <AutonomyPicker
        defaultValue="reply"
        agentName="a Mídia paga"
        disabledReason={
          role === "editor"
            ? "Só quem administra a Lumi muda a autonomia"
            : undefined
        }
      />
    </div>
  )
}
