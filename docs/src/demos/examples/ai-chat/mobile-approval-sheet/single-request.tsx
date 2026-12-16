import { IconBell } from "@tabler/icons-react"
import { useState } from "react"

import {
  MobileApproval,
  type MobileApprovalAction,
  type MobileApprovalStatus,
} from "@/components/ui/ai-chat/mobile-approval"
import { Button } from "@/components/ui/button"

const results: Partial<Record<MobileApprovalStatus, string>> = {
  approved: "The Holiday Kit post goes out on Friday at 18:00.",
  rejected: "The post stays on Thursday at noon, as it was.",
}

const pause = (ms: number) =>
  new Promise((resolve) => window.setTimeout(resolve, ms))

export default function MobileApprovalSheetSingleRequest() {
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState<MobileApprovalStatus>("pending")

  const decide = async (action: "approve" | "reject") => {
    await pause(600)
    setStatus(action === "approve" ? "approved" : "rejected")
  }

  const handle = (action: MobileApprovalAction) => {
    if (action === "approve" || action === "reject") return decide(action)
    if (action === "undo") setStatus("pending")
    if (action === "open-conversation" || action === "explain") setOpen(false)
    return undefined
  }

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <IconBell aria-hidden="true" />
        Open the notification
      </Button>
      <MobileApproval
        open={open}
        onOpenChange={setOpen}
        status={status}
        outcome={results[status]}
        agentName="Planning"
        agentHue="nebula"
        requestedAt="2026-12-16T08:50:00-03:00"
        now="2026-12-16T09:02:00-03:00"
        summary="Planning wants to move the Holiday Kit post from Thursday at noon to Friday at 18:00, when your audience buys the most."
        details={[
          { label: "Today", value: "Thu, Dec 17, 12:00" },
          { label: "Proposed", value: "Fri, Dec 18, 18:00" },
          { label: "Account", value: "@lumicosmetics" },
        ]}
        onAction={handle}
      />
    </>
  )
}
