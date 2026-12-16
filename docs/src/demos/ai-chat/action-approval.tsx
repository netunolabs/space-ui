import { IconBrandInstagram } from "@tabler/icons-react"
import { useEffect, useRef, useState } from "react"

import {
  ActionApproval,
  type ApprovalChoice,
  ApprovalPost,
  type ApprovalStatus,
} from "@/components/ui/ai-chat/action-approval"
import { ActionReceipt } from "@/components/ui/ai-chat/action-receipt"
import { formatDay, formatTime } from "@/components/ui/ai-chat/chat-format"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"

const carousel = [
  {
    src: "/scenery/kanab-canyon.jpg",
    alt: "Red rock canyon at sunset",
  },
  {
    src: "/scenery/zoroaster-peak.jpg",
    alt: "Rocky peak among clouds in the Grand Canyon",
  },
  { src: "/scenery/twilight.jpg", alt: "Twilight sky over a lake" },
]

const slots = [
  {
    date: "2026-12-10",
    time: "19:00",
    reason: "tonight's peak",
    activity: 0.92,
  },
  {
    date: "2026-12-11",
    time: "12:00",
    reason: "lots of people at lunchtime",
    activity: 0.71,
  },
]

export default function ActionApprovalDemo() {
  const [status, setStatus] = useState<ApprovalStatus>("pending")
  const [choice, setChoice] = useState<ApprovalChoice>()
  const [receipt, setReceipt] = useState("")
  const [reason, setReason] = useState<string>()
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const answer = (next: ApprovalChoice, done: ApprovalStatus, text = "") => {
    setChoice(next)
    setStatus("resolving")
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setReceipt(text)
      setStatus(done)
    }, 700)
  }

  const announcements: Partial<Record<ApprovalStatus, string>> = {
    approved: `Approved. ${receipt}.`,
    declined: "Declined. Nothing was published.",
  }

  return (
    <div className="w-full max-w-xl">
      <ActionApproval
        status={status}
        choice={choice}
        summary="Publish to Instagram @lumicosmetics"
        title="Publish to Instagram @lumicosmetics now"
        audience="Visible to 12.4K followers"
        approveLabel="Publish 1 post"
        denyLabel="Don't publish"
        reasonPrompt="Don't publish. Want to tell the Community manager why?"
        reasonPlaceholder="For example: I'd rather publish after tomorrow's Reel"
        schedulePicker={{
          now: "2026-12-10T14:32:00-03:00",
          suggestions: slots,
        }}
        onApprove={() =>
          answer(
            "approve",
            "approved",
            `Published to Instagram at ${formatTime(new Date())}`,
          )
        }
        onSchedule={(slot) =>
          slot &&
          answer(
            "schedule",
            "approved",
            `Scheduled on Instagram for ${formatDay(slot.date)}, ${slot.time}`,
          )
        }
        onDeny={(text) => {
          setReason(text?.trim() || undefined)
          answer("deny", "declined")
        }}
        announcement={announcements[status]}
        resolution={
          status === "approved" ? (
            <>
              <ApprovalRecord status="approved" action="publish to Instagram" />
              <ActionReceipt>{receipt}</ActionReceipt>
            </>
          ) : (
            <ApprovalRecord
              status="rejected"
              action="publish to Instagram"
              reason={reason}
            />
          )
        }
      >
        <ApprovalPost
          images={carousel}
          icon={IconBrandInstagram}
          meta="@lumicosmetics · Carousel with 3 images"
          caption="Treat the ones you love to the Lumi Holiday Kit: serum, moisturizer and face mask in an exclusive pouch. #LumiHolidayKit #HolidayGift"
        />
      </ActionApproval>
    </div>
  )
}
