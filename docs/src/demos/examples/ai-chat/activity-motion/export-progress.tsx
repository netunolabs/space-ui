import {
  IconCheck,
  IconDownload,
  IconFileSpreadsheet,
} from "@tabler/icons-react"
import { useState } from "react"

import { Spinner, SweepBar } from "@/components/ui/ai-chat/activity-motion"
import { IconBox } from "@/components/ui/ai-chat/icon-box"
import { Button } from "@/components/ui/button"

type ExportStatus = "idle" | "exporting" | "ready"

const wait = (ms: number) =>
  new Promise((resolve) => window.setTimeout(resolve, ms))

export default function ActivityMotionExportProgress() {
  const [status, setStatus] = useState<ExportStatus>("idle")

  const exportComments = async () => {
    setStatus("exporting")
    try {
      await wait(2500)
      setStatus("ready")
    } catch (error) {
      setStatus("idle")
      throw error
    }
  }

  return (
    <div className="grid w-full max-w-sm gap-3 text-sm">
      <div className="grid gap-2">
        <div className="flex min-h-7 items-center gap-2">
          <IconBox icon={IconFileSpreadsheet} />
          <span className="min-w-0 flex-1 truncate">November comments</span>
          <span className="text-faint-foreground tabular-nums">1,204 rows</span>
        </div>
        {status === "exporting" && (
          <SweepBar label="Exporting the November comments" />
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          size="compact"
          variant="outline"
          pendingAnnouncement="Exporting the comments"
          onClick={exportComments}
        >
          <IconDownload data-show="idle" aria-hidden="true" />
          <span data-show="pending">
            <Spinner className="size-3.5" />
          </span>
          <span data-show="idle">Export CSV</span>
          <span data-show="pending">Exporting…</span>
        </Button>
        <p
          aria-live="polite"
          className="flex items-center gap-1.5 text-muted-foreground"
        >
          {status === "ready" && (
            <>
              <IconBox icon={IconCheck} tone="success" />
              november-comments.csv ready
            </>
          )}
        </p>
      </div>
    </div>
  )
}
