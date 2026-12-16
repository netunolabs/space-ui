import { IconDeviceFloppy } from "@tabler/icons-react"
import { useState } from "react"

import {
  QuietToggle,
  RequestActions,
  RequestButton,
  RequestCard,
  RequestFrame,
  RequestTitle,
} from "@/components/ui/ai-chat/request-frame"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"

type View = "changes" | "final"

type Answer = "pending" | "approved" | "rejected"

const views = [
  { value: "changes", label: "Changes" },
  { value: "final", label: "Final text" },
] as const

export default function RequestFrameReviewToggle() {
  const [view, setView] = useState<View>("changes")
  const [answer, setAnswer] = useState<Answer>("pending")

  return (
    <div className="w-full max-w-lg">
      <RequestFrame
        slot="caption-review"
        status={answer}
        label="Caption review"
        summary="Holiday Kit carousel"
        meta="requested 2 h ago"
        note={
          <>
            <IconDeviceFloppy aria-hidden="true" stroke={1.75} />
            Draft saved
          </>
        }
        resolved={answer !== "pending"}
        announcement={answer === "approved" ? "Caption approved." : ""}
        resolution={
          answer !== "pending" && (
            <ApprovalRecord status={answer} action="use the revised caption" />
          )
        }
      >
        <RequestTitle>
          The editor suggested 2 changes to the caption
        </RequestTitle>
        <RequestCard>
          <div className="flex items-center justify-between gap-2 border-b border-border-subtle py-1 pr-1 pl-3 text-xs text-muted-foreground">
            Carousel caption
            <QuietToggle
              label="Show"
              value={view}
              onValueChange={setView}
              options={views}
            />
          </div>
          <p className="px-3 py-2.5 text-[13px] leading-5">
            {view === "changes" ? (
              <>
                The gift{" "}
                <del className="text-status-danger-text">for everyone</del>{" "}
                <ins className="text-status-success-text no-underline">
                  that cares
                </ins>{" "}
                is here: Holiday Kit with free shipping{" "}
                <ins className="text-status-success-text no-underline">
                  until December 20
                </ins>
                .
              </>
            ) : (
              "The gift that cares is here: Holiday Kit with free shipping until December 20."
            )}
          </p>
        </RequestCard>
        <RequestActions
          start={
            <RequestButton look="ghost" onClick={() => setAnswer("rejected")}>
              Keep the original
            </RequestButton>
          }
        >
          <RequestButton look="primary" onClick={() => setAnswer("approved")}>
            Approve caption
          </RequestButton>
        </RequestActions>
      </RequestFrame>
    </div>
  )
}
