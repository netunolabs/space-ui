import { useRef, useState } from "react"

import { RequestBanner } from "@/components/ui/ai-chat/request-banner"
import {
  RequestActions,
  RequestButton,
  RequestCard,
  RequestDescription,
  RequestResolution,
  RequestTitle,
} from "@/components/ui/ai-chat/request-frame"
import {
  ApprovalRecord,
  type ApprovalRecordStatus,
} from "@/components/ui/ai-chat/request-record"

const messages = [
  {
    from: "@bia.martins",
    text: "Has my order 4821 shipped yet?",
    reply:
      "Hi, Bia! It shipped this morning, and the tracking code goes to you by email.",
  },
  {
    from: "@lucas_f",
    text: "Can I swap the kit's moisturizer for another one?",
    reply:
      "Hi, Lucas! Yes, you can: reply with the name of the other moisturizer.",
  },
  {
    from: "@renata.alves",
    text: "Do you deliver to Manaus before the holidays?",
    reply: "Hi, Renata! We do: orders by Dec 15 arrive before the 24th.",
  },
  {
    from: "@gui.s",
    text: "Does the serum work for oily skin?",
    reply: "Hi, Gui! It does: it's oil free and doesn't clog pores.",
  },
  {
    from: "@paulaterra",
    text: "Is there a coupon for a first purchase?",
    reply: "Hi, Paula! Use WELCOME10 for 10% off your first purchase.",
  },
  {
    from: "@marcos.v",
    text: "Can I pay by bank slip?",
    reply:
      "Hi, Marcos! Yes: the bank slip shows up in the last step of the cart.",
  },
]

export default function RequestBannerLimitedHeight() {
  const [status, setStatus] = useState<ApprovalRecordStatus>()
  const handoff = useRef(false)

  const decide = (next: ApprovalRecordStatus) => {
    handoff.current = true
    setStatus(next)
  }

  if (status)
    return (
      <RequestResolution focusFrom={handoff} className="w-full max-w-xl">
        <ApprovalRecord status={status} action="reply to 6 messages" />
      </RequestResolution>
    )

  return (
    <div className="w-full max-w-xl [--request-banner-max-height:260px]">
      <RequestBanner label="Approval needed" summary="Reply to 6 DMs">
        <RequestTitle>Reply to 6 Instagram DMs</RequestTitle>
        <RequestDescription>
          Only the person who wrote sees each reply
        </RequestDescription>
        <RequestCard>
          <ul className="divide-y divide-border-subtle text-[13px] leading-[18px]">
            {messages.map((message) => (
              <li key={message.from} className="grid gap-1 px-3 py-2.5">
                <p className="text-muted-foreground">
                  {message.from}: {message.text}
                </p>
                <p className="text-foreground">{message.reply}</p>
              </li>
            ))}
          </ul>
        </RequestCard>
        <RequestActions
          start={
            <RequestButton look="ghost" onClick={() => decide("rejected")}>
              Don't reply
            </RequestButton>
          }
        >
          <RequestButton look="primary" onClick={() => decide("approved")}>
            Reply to 6 messages
          </RequestButton>
        </RequestActions>
      </RequestBanner>
    </div>
  )
}
