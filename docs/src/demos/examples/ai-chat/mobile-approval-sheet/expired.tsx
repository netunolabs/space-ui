import { useState } from "react"

import { MobileApproval } from "@/components/ui/ai-chat/mobile-approval"
import { Button } from "@/components/ui/button"

export default function MobileApprovalSheetExpired() {
  const [open, setOpen] = useState(false)

  return (
    <div className="grid justify-items-center gap-2 text-center">
      <p className="text-sm text-muted-foreground">
        Notification from yesterday, 9:10 · Paid media
      </p>
      <Button variant="outline" onClick={() => setOpen(true)}>
        View the request
      </Button>
      <MobileApproval
        open={open}
        onOpenChange={setOpen}
        status="expired"
        agentName="Paid media"
        agentHue="tide"
        requestedAt="2026-12-15T09:10:00-03:00"
        summary="Paid media wants to raise the remarketing maximum bid from $4 to $6."
        outcome="The request was valid until 12:00 yesterday. Bids stay at $4, and Paid media will ask again in the conversation if it still makes sense."
        onAction={(action) => {
          if (action === "open-conversation") setOpen(false)
        }}
      />
    </div>
  )
}
