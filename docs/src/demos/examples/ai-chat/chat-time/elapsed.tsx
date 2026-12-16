import { IconFileExport } from "@tabler/icons-react"
import { useEffect, useState } from "react"

import { Duration, ElapsedTime } from "@/components/ui/ai-chat/chat-time"
import { Button } from "@/components/ui/button"

type Export =
  | { status: "idle" }
  | { status: "running"; startedAt: number }
  | { status: "done"; seconds: number }

export default function ChatTimeElapsed() {
  const [job, setJob] = useState<Export>({ status: "idle" })

  useEffect(() => {
    if (job.status !== "running") return
    const finish = window.setTimeout(() => {
      const seconds = Math.floor((Date.now() - job.startedAt) / 1000)
      setJob({ status: "done", seconds })
    }, 4200)
    return () => window.clearTimeout(finish)
  }, [job])

  return (
    <div className="flex w-full max-w-md items-center gap-3 text-sm">
      <p className="flex min-w-0 flex-1 items-center gap-1.5 text-muted-foreground">
        <IconFileExport
          aria-hidden="true"
          stroke={1.75}
          className="size-4 shrink-0 text-icon"
        />
        {job.status === "idle" && "November spreadsheet, 1,240 rows"}
        {job.status === "running" && (
          <>
            Exporting the spreadsheet
            <ElapsedTime startedAt={job.startedAt} min={1} />
          </>
        )}
        {job.status === "done" && (
          <>
            Exported in <Duration seconds={job.seconds} />
          </>
        )}
      </p>
      <Button
        size="compact"
        variant="outline"
        disabled={job.status === "running"}
        focusableWhenDisabled
        onClick={() => setJob({ status: "running", startedAt: Date.now() })}
      >
        Export
      </Button>
    </div>
  )
}
