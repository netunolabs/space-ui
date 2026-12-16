import { useEffect, useRef, useState } from "react"

import { Composer, type ComposerApi } from "@/components/ui/ai-chat/composer"
import { RequestBanner } from "@/components/ui/ai-chat/request-banner"
import {
  RequestActions,
  RequestButton,
  RequestDescription,
  RequestTitle,
} from "@/components/ui/ai-chat/request-frame"
import { SendButton } from "@/components/ui/ai-chat/send-button"

export default function RequestBannerWhileTyping() {
  const [draft, setDraft] = useState(
    "What was the CPA of the holiday campaigns yesterday?",
  )
  const [asking, setAsking] = useState(false)
  const composer = useRef<ComposerApi>(null)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const send = () => {
    if (!draft.trim()) return
    setDraft("")
    if (asking) return
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setAsking(true), 1200)
  }

  const answer = () => {
    setAsking(false)
    composer.current?.focus()
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      {asking && (
        <RequestBanner label="Approval needed" summary="Pause Broad reach">
          <RequestTitle>
            Pause the Broad reach campaign on Meta Ads
          </RequestTitle>
          <RequestDescription>
            CPA went over $50 in the last 3 days. The budget goes back to the
            month's balance.
          </RequestDescription>
          <RequestActions
            start={
              <RequestButton look="ghost" onClick={answer}>
                Keep it active
              </RequestButton>
            }
          >
            <RequestButton look="primary" onClick={answer}>
              Pause campaign
            </RequestButton>
          </RequestActions>
        </RequestBanner>
      )}
      <Composer
        apiRef={composer}
        label="Message to Paid media"
        placeholder="Ask Paid media for something…"
        shortcut={null}
        value={draft}
        onValueChange={setDraft}
        onSubmit={send}
        end={
          <SendButton
            pendingRequest={asking}
            hasDraft={draft.trim() !== ""}
            onSend={send}
          />
        }
      />
    </div>
  )
}
