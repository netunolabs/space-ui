import { IconDeviceMobile } from "@tabler/icons-react"
import { useState } from "react"

import {
  MobileApproval,
  type MobileApprovalAction,
} from "@/components/ui/ai-chat/mobile-approval"
import { Button } from "@/components/ui/button"

const replies: Partial<Record<MobileApprovalAction, string>> = {
  "open-desktop": "Got it: the request opens when you sign in on the computer.",
  "show-summary": "Opening the summary of the 8 swaps in the conversation…",
}

export default function MobileApprovalSheetNeedsDesktop() {
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState("")

  const handle = (action: MobileApprovalAction) => {
    const reply = replies[action]
    if (!reply) return
    setNote(reply)
    setOpen(false)
  }

  return (
    <div className="grid justify-items-center gap-2 text-center">
      <Button variant="outline" onClick={() => setOpen(true)}>
        <IconDeviceMobile aria-hidden="true" />
        Open the request on the phone
      </Button>
      <p role="status" className="min-h-5 text-sm text-muted-foreground">
        {note}
      </p>
      <MobileApproval
        agentName="Creative studio"
        agentHue="mars"
        requestedAt="2026-12-16T10:15:00-03:00"
        now="2026-12-16T10:20:00-03:00"
        summary="Creative studio wants to swap the 8 creatives of the Summer 2027 campaign for new versions."
        status="needs-desktop"
        outcome="There are 8 images to compare with the current ones, side by side. On the phone you can see the summary, but not decide."
        open={open}
        onOpenChange={setOpen}
        onAction={handle}
      />
    </div>
  )
}
