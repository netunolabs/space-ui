import { IconDeviceFloppy } from "@tabler/icons-react"
import { registerShortcut } from "@ui-sdk/core/shortcuts"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipShortcut,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const SAVE_KEYS = "mod+s"

const clockTime = () =>
  new Date().toLocaleTimeString("en-US", { timeStyle: "short" })

export default function TooltipWithShortcut() {
  const [savedAt, setSavedAt] = useState<string | null>(null)

  useEffect(
    () => registerShortcut(SAVE_KEYS, () => setSavedAt(clockTime())),
    [],
  )

  return (
    <div className="flex items-center gap-3">
      <Tooltip shortcut={SAVE_KEYS}>
        <TooltipTrigger
          render={
            <Button
              variant="outline"
              size="icon"
              onClick={() => setSavedAt(clockTime())}
            />
          }
        >
          <IconDeviceFloppy />
        </TooltipTrigger>
        <TooltipContent>
          Save draft
          <TooltipShortcut />
        </TooltipContent>
      </Tooltip>
      <span role="status" className="text-sm text-muted-foreground">
        {savedAt ? `Draft saved at ${savedAt}` : "Not saved yet"}
      </span>
    </div>
  )
}
