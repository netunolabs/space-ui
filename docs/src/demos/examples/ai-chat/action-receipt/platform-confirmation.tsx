import { useCallback, useEffect, useRef, useState } from "react"

import { ActionReceipt } from "@/components/ui/ai-chat/action-receipt"
import { formatTime } from "@/components/ui/ai-chat/chat-format"
import { Button } from "@/components/ui/button"

type Publish =
  | { status: "pending" }
  | { status: "done"; at: Date }
  | { status: "failed" }

function PublishReceipt({
  publish,
  onRetry,
}: {
  publish: Publish
  onRetry: () => void
}) {
  if (publish.status === "failed")
    return (
      <ActionReceipt
        status="failed"
        meta="the video is longer than 90 s"
        action={{ label: "Trim and publish", onClick: onRetry }}
        announce
      >
        Reel not published to Instagram
      </ActionReceipt>
    )
  if (publish.status === "done")
    return (
      <ActionReceipt
        link={{
          href: "https://www.instagram.com/reel/holiday-kit-2026/",
          label: "View Reel",
        }}
        meta="Approved by you"
        announce
      >
        {`Reel published to Instagram at ${formatTime(publish.at)}`}
      </ActionReceipt>
    )
  return (
    <ActionReceipt
      status="pending"
      meta="waiting for Instagram to confirm"
      announce
    >
      Publishing the Holiday Kit Reel to Instagram
    </ActionReceipt>
  )
}

export default function ActionReceiptPlatformConfirmation() {
  const [publish, setPublish] = useState<Publish>({ status: "pending" })
  const timer = useRef(0)

  const waitForPlatform = useCallback((accepted: boolean) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setPublish(
        accepted ? { status: "done", at: new Date() } : { status: "failed" },
      )
    }, 2000)
  }, [])

  useEffect(() => {
    waitForPlatform(true)
    return () => window.clearTimeout(timer.current)
  }, [waitForPlatform])

  const send = (accepted: boolean) => {
    setPublish({ status: "pending" })
    waitForPlatform(accepted)
  }

  return (
    <div className="grid w-full max-w-xl gap-3">
      <PublishReceipt publish={publish} onRetry={() => send(true)} />
      <div className="flex flex-wrap gap-2">
        <Button size="compact" variant="outline" onClick={() => send(true)}>
          Publish again
        </Button>
        <Button size="compact" variant="outline" onClick={() => send(false)}>
          Publish the 2 min version
        </Button>
      </div>
    </div>
  )
}
