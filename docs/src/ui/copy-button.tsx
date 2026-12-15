import { IconCheck, IconCopy, IconX } from "@tabler/icons-react"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"

type Status = "idle" | "copied" | "failed"

const messages: Record<Status, string> = {
  idle: "",
  copied: "Copied",
  failed: "Copy failed",
}

type CopyButtonProps = { text: string; label?: string }

export function CopyButton({ text, label = "Copy code" }: CopyButtonProps) {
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
        variant="ghost"
        size="icon-sm"
        aria-label={label}
        onClick={copy}
        className="text-muted-foreground hover:text-foreground"
      >
        {status === "copied" && <IconCheck className="text-eyebrow" />}
        {status === "failed" && <IconX className="text-destructive" />}
        {status === "idle" && <IconCopy />}
      </Button>
      <span role="status" className="sr-only">
        {messages[status]}
      </span>
    </>
  )
}
