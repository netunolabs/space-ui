import { IconBrandInstagram } from "@tabler/icons-react"
import { useEffect, useState } from "react"

import {
  RequestActions,
  RequestButton,
  RequestDescription,
  RequestFrame,
  RequestTitle,
} from "@/components/ui/ai-chat/request-frame"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"

type Stage = "pending" | "sending" | "failed" | "approved" | "rejected"

const announcements: Partial<Record<Stage, string>> = {
  approved: "Published on Instagram.",
  rejected: "Declined. The Reel was not published.",
}

export default function RequestFrameSending() {
  const [stage, setStage] = useState<Stage>("pending")
  const [tries, setTries] = useState(0)
  const sending = stage === "sending"

  useEffect(() => {
    if (!sending) return
    const reply = window.setTimeout(
      () => setStage(tries === 1 ? "failed" : "approved"),
      1500,
    )
    return () => window.clearTimeout(reply)
  }, [sending, tries])

  const publish = () => {
    setTries((count) => count + 1)
    setStage("sending")
  }

  return (
    <div className="w-full max-w-lg">
      <RequestFrame
        slot="publish-reels"
        status={stage}
        label="Approval needed"
        summary="Publish the gift Reel"
        busy={sending}
        error={
          stage === "failed" &&
          "Instagram didn't respond and nothing was published. Try again."
        }
        resolved={stage === "approved" || stage === "rejected"}
        announcement={announcements[stage]}
        resolution={
          (stage === "approved" || stage === "rejected") && (
            <ApprovalRecord status={stage} action="publish the gift Reel" />
          )
        }
      >
        <RequestTitle>Publish the gift Reel now</RequestTitle>
        <RequestDescription>
          On Instagram @lumicosmetics, to 12.4K followers
        </RequestDescription>
        <RequestActions
          start={
            <RequestButton
              look="ghost"
              disabled={sending}
              onClick={() => setStage("rejected")}
            >
              Not now
            </RequestButton>
          }
        >
          <RequestButton
            look="primary"
            icon={IconBrandInstagram}
            busy={sending}
            onClick={publish}
          >
            {stage === "failed" ? "Try again" : "Publish"}
          </RequestButton>
        </RequestActions>
      </RequestFrame>
    </div>
  )
}
