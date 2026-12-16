import { IconCheck } from "@tabler/icons-react"
import { useEffect, useState } from "react"

import { Spinner } from "@/components/ui/ai-chat/activity-motion"
import { IconBox } from "@/components/ui/ai-chat/icon-box"
import { Button } from "@/components/ui/button"

export default function IconBoxRunningStep() {
  const [running, setRunning] = useState(true)

  useEffect(() => {
    if (!running) return
    const done = window.setTimeout(() => setRunning(false), 2000)
    return () => window.clearTimeout(done)
  }, [running])

  return (
    <div className="flex w-full max-w-md items-center gap-3 text-sm">
      <p
        aria-live="polite"
        className="flex min-w-0 flex-1 items-center gap-1.5 text-muted-foreground"
      >
        {running ? (
          <IconBox>
            <Spinner />
          </IconBox>
        ) : (
          <IconBox icon={IconCheck} tone="success" />
        )}
        {running
          ? "Generating 4 captions for the Holiday Kit"
          : "Generated 4 captions for the Holiday Kit"}
      </p>
      <Button
        size="compact"
        variant="outline"
        disabled={running}
        focusableWhenDisabled
        onClick={() => setRunning(true)}
      >
        Generate again
      </Button>
    </div>
  )
}
