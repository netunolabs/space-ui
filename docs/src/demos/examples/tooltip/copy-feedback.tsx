import { IconCheck, IconLink } from "@tabler/icons-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const postUrl = "https://example.com/holiday-kit"

export default function TooltipCopyFeedback() {
  const [copied, setCopied] = useState(false)

  async function copyLink() {
    await navigator.clipboard.writeText(postUrl)
    setCopied(true)
  }

  return (
    <div className="flex items-center gap-2 rounded-lg border py-1 ps-3 pe-1">
      <span className="truncate font-mono text-xs text-muted-foreground">
        {postUrl}
      </span>
      <Tooltip
        closeOnPress={false}
        onOpenChangeComplete={(open) => {
          if (!open) setCopied(false)
        }}
      >
        <TooltipTrigger
          render={<Button variant="ghost" size="icon-sm" onClick={copyLink} />}
        >
          {copied ? <IconCheck /> : <IconLink />}
        </TooltipTrigger>
        <TooltipContent>{copied ? "Link copied" : "Copy link"}</TooltipContent>
      </Tooltip>
    </div>
  )
}
