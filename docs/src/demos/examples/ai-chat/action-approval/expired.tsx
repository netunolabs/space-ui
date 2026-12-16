import { IconBrandTiktok } from "@tabler/icons-react"
import { useState } from "react"

import {
  ActionApproval,
  ApprovalPost,
  type ApprovalStatus,
} from "@/components/ui/ai-chat/action-approval"
import { formatDay } from "@/components/ui/ai-chat/chat-format"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"

export default function ActionApprovalExpired() {
  const [status, setStatus] = useState<ApprovalStatus>("expired")
  const [record, setRecord] = useState("")

  return (
    <div className="w-full max-w-xl">
      <ActionApproval
        status={status}
        summary="Publish to TikTok @lumicosmetics"
        title="Publish to TikTok @lumicosmetics at 12:00"
        audience="The time passed without an answer, and nothing was published"
        approveLabel="Publish video"
        denyLabel="Don't publish"
        schedulePicker={{
          now: "2026-12-10T14:32:00-03:00",
          suggestions: [
            {
              date: "2026-12-10",
              time: "20:00",
              reason: "today's TikTok peak",
              activity: 0.88,
            },
            {
              date: "2026-12-11",
              time: "07:30",
              reason: "before the work",
              activity: 0.52,
            },
          ],
        }}
        onSchedule={(slot) => {
          if (!slot) return
          setRecord(
            `publish to TikTok on ${formatDay(slot.date)}, ${slot.time}`,
          )
          setStatus("approved")
        }}
        onDismiss={() => {
          setRecord("publish to TikTok at 12:00")
          setStatus("declined")
        }}
        resolution={
          <ApprovalRecord
            status={status === "approved" ? "approved" : "stopped"}
            action={record}
            reason={status === "approved" ? undefined : "request expired"}
          />
        }
      >
        <ApprovalPost
          images={[
            {
              src: "/scenery/pink-terraces.jpg",
              alt: "Pink limestone terraces with blue water",
            },
          ]}
          icon={IconBrandTiktok}
          meta="@lumicosmetics · 28 s video"
          caption="3 ways to use the Holiday Kit serum in your night routine. Which one is yours? #LumiHolidayKit"
        />
      </ActionApproval>
    </div>
  )
}
