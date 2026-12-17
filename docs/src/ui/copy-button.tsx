import { IconCheck, IconCopy, IconX } from "@tabler/icons-react"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"

type Status = "idle" | "copied" | "failed"

const messages: Record<Status, string> = {
  idle: "",
  copied: "Copied",
  failed: "Copy failed",
}

type CopyButtonProps = { text: string; label?: string; showLabel?: boolean }

export function CopyButton({
  text,
  label = "Copy code",
  showLabel = false,
}: CopyButtonProps) {
  const [status, setStatus] = useState<Status>("idle")

  useEffect(() => {
    if (status === "idle") return
    const timer = setTimeout(() => setStatus("idle"), 2000)
    return () => clearTimeout(timer)
  }, [status])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setStatus("copied")
    } catch {
      setStatus("failed")
    }
  }

  return (
    <>
      <Button
        variant={showLabel ? "outline" : "ghost"}
        size={showLabel ? "sm" : "icon-sm"}
        aria-label={showLabel ? undefined : label}
        onClick={copy}
        className={
          showLabel ? undefined : "text-muted-foreground hover:text-foreground"
        }
      >
        {status === "copied" && <IconCheck className="text-eyebrow" />}
        {status === "failed" && <IconX className="text-destructive" />}
        {status === "idle" && <IconCopy />}
        {showLabel && label}
      </Button>
      <span role="status" className="sr-only">
        {messages[status]}
      </span>
    </>
  )
}
