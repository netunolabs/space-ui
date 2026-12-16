import { IconBrandMeta, IconListCheck } from "@tabler/icons-react"
import { useEffect, useRef, useState } from "react"

import { ChatProse } from "@/components/ui/ai-chat/chat-prose"
import { Composer, type ComposerApi } from "@/components/ui/ai-chat/composer"
import {
  PlanReview,
  type PlanStatus,
} from "@/components/ui/ai-chat/plan-review"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import { WorkRow } from "@/components/ui/ai-chat/work-row"

const announcements: Partial<Record<PlanStatus, string>> = {
  approved: "Plan approved. Paid media started creating the ad sets.",
  adjusting: "Write what to change in the plan in the message field.",
}

export default function PlanReviewDemo() {
  const [status, setStatus] = useState<PlanStatus>("pending")
  const [draft, setDraft] = useState("")
  const composer = useRef<ComposerApi>(null)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const approve = () => {
    setStatus("resolving")
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setStatus("approved"), 700)
  }

  const askForChanges = () => {
    window.clearTimeout(timer.current)
    setStatus("adjusting")
    setDraft("Change in the plan: ")
    composer.current?.focus()
  }

  const sendChanges = () => {
    if (!draft.trim()) return
    setDraft("")
    if (status === "adjusting") setStatus("pending")
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <PlanReview
        status={status}
        summary="Holiday 2026 campaign, 3 ad sets"
        planLabel="Campaign plan"
        impact="Will create 3 ad sets in Meta Ads and use up to $1,200/day"
        announcement={announcements[status]}
        onApprove={approve}
        onAdjust={askForChanges}
        resolution={
          <>
            <WorkRow
              icon={IconListCheck}
              verb="Plan approved by you:"
              object="Holiday 2026 campaign"
            />
            <WorkRow
              icon={IconBrandMeta}
              status="running"
              verb="Creating"
              object="3 ad sets in Meta Ads"
            />
          </>
        }
      >
        <ChatProse>
          <p>
            <strong>Holiday 2026 campaign plan</strong>
          </p>
          <ol>
            <li>Repeat buyers audience: $500/day</li>
            <li>Buyer lookalike: $400/day</li>
            <li>Cart remarketing: $300/day</li>
          </ol>
          <p>
            Starts tomorrow, Fri, Dec 11, at 8:00 and runs until Dec 24. The ads
            use the Holiday Kit carousel and the launch Reel.
          </p>
        </ChatProse>
      </PlanReview>
      <Composer
        apiRef={composer}
        label="Message to Paid media"
        placeholder="Ask Paid media for something…"
        value={draft}
        onValueChange={setDraft}
        onSubmit={sendChanges}
        end={
          <SendButton
            pendingRequest={status === "pending"}
            hasDraft={draft.trim() !== ""}
            onSend={sendChanges}
          />
        }
      />
    </div>
  )
}
