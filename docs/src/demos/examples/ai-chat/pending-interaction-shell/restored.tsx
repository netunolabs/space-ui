import { useRef, useState } from "react"

import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import { RequestBanner } from "@/components/ui/ai-chat/request-banner"
import {
  RequestActions,
  RequestButton,
  RequestDescription,
  RequestResolution,
  RequestTitle,
} from "@/components/ui/ai-chat/request-frame"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"

export default function RequestBannerRestored() {
  const [open, setOpen] = useState(false)
  const [reserveOk, setReserveOk] = useState<boolean>()
  const answeredHere = useRef(false)

  const answer = (yes: boolean) => {
    answeredHere.current = true
    setReserveOk(yes)
  }

  return reserveOk === undefined ? (
    <RequestBanner
      label="Budget control"
      summary="Can I use the December reserve?"
      meta="3 h ago"
      leading={<AgentAvatar hue="saturn" size={16} />}
      announce={false}
      open={open}
      onOpenChange={setOpen}
      className="w-full max-w-xl"
    >
      <RequestTitle>Can I use the December reserve ($2,000)?</RequestTitle>
      <RequestDescription>
        Cart remarketing spends the day's budget before 18:00, when most people
        buy.
      </RequestDescription>
      <RequestActions
        start={
          <RequestButton look="ghost" onClick={() => setOpen(false)}>
            Later
          </RequestButton>
        }
      >
        <RequestButton onClick={() => answer(false)}>
          Don't use it
        </RequestButton>
        <RequestButton look="primary" onClick={() => answer(true)}>
          Use the reserve
        </RequestButton>
      </RequestActions>
    </RequestBanner>
  ) : (
    <RequestResolution focusFrom={answeredHere} className="w-full max-w-xl">
      <ApprovalRecord
        status={reserveOk ? "approved" : "rejected"}
        action="use the December reserve"
      />
    </RequestResolution>
  )
}
