import { useState } from "react"

import { PlatformQuery } from "@/components/ui/ai-chat/platform-query"
import { Button } from "@/components/ui/button"

type Attempt = "error" | "running" | "done"

const wait = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms))

export default function PlatformQueryRetry() {
  const [attempt, setAttempt] = useState<Attempt>("error")
  const [startedAt, setStartedAt] = useState(() => Date.now())

  const query = async () => {
    setAttempt("running")
    setStartedAt(Date.now())
    await wait(2500)
    setAttempt("done")
  }

  return (
    <div className="grid w-full max-w-xl justify-items-start gap-3">
      <PlatformQuery
        className="w-full"
        platform="instagram"
        verb={{
          running: "Checking reach on Instagram",
          done: "Checked reach on Instagram",
          failed: "Check reach on Instagram",
        }}
        object="Evening routine Reel"
        status={attempt}
        startedAt={startedAt}
        duration={attempt === "error" ? 30 : 2}
        defaultOpen
        reason={
          attempt === "error" &&
          "Instagram didn't respond in 30 s. The reach quoted in the conversation may be outdated."
        }
        params={[
          { label: "Account", value: "@lumicosmetics" },
          {
            label: "Metrics",
            value: "reach, saves and shares",
          },
        ]}
        result={
          attempt === "done" && (
            <p className="border-t border-border-subtle px-3 py-2.5 text-[13px] leading-5 text-foreground">
              The Reel reached 38.4K accounts, with 2.1K saves and 640 shares
              since it was published.
            </p>
          )
        }
      />
      <Button
        size="xs"
        variant="outline"
        pendingAnnouncement="Checking Instagram"
        onClick={query}
      >
        {attempt === "error" ? "Try again" : "Check again"}
      </Button>
    </div>
  )
}
