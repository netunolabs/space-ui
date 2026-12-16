import { IconBrandInstagram } from "@tabler/icons-react"
import { useEffect, useRef, useState } from "react"

import {
  ActionApproval,
  ApprovalPost,
  type ApprovalStatus,
} from "@/components/ui/ai-chat/action-approval"
import { ActionReceipt } from "@/components/ui/ai-chat/action-receipt"
import {
  type GeneratedImage,
  GeneratedImages,
} from "@/components/ui/ai-chat/generated-images"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"
import type { ResultProps } from "./threads"

const photos = [
  {
    id: "sea",
    src: "/scenery/calm-sea.jpg",
    alt: "Calm sea in the late afternoon, with a sailboat in the distance",
  },
  {
    id: "arch",
    src: "/scenery/natural-arch.jpg",
    alt: "Rock arch over blue water",
  },
  {
    id: "terraces",
    src: "/scenery/white-terraces.jpg",
    alt: "Pale terraces stepping down to a lake",
  },
  {
    id: "night",
    src: "/scenery/twilight.jpg",
    alt: "Red sky reflected in the water after sunset",
  },
]

const FIRST_MS = 1300
const STAGGER_MS = 600

function photoAt(index: number, elapsed: number): GeneratedImage {
  const { id, src, alt } = photos[index]
  const end = FIRST_MS + index * STAGGER_MS
  if (elapsed >= end) return { id, src, alt, state: "ready" }
  const progress = Math.round((elapsed / end) * 100)
  return { id, alt, state: "generating", progress }
}

export function PostResult({ elapsed }: ResultProps) {
  const [chosen, setChosen] = useState<string[]>([])
  const images = photos.map((_, index) => photoAt(index, elapsed))
  const ready = images.every((image) => image.state === "ready")
  return (
    <>
      <GeneratedImages
        images={images}
        status={ready ? "ready" : "generating"}
        ratio="4:5"
        prompt="Party on a deck by the sea, late afternoon light"
        onUse={chosen.length > 0 ? undefined : setChosen}
      />
      {chosen.length > 0 && <ScheduleRequest chosen={chosen} />}
    </>
  )
}

function ScheduleRequest({ chosen }: { chosen: string[] }) {
  const [status, setStatus] = useState<ApprovalStatus>("pending")
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const answer = (next: ApprovalStatus) => {
    window.clearTimeout(timer.current)
    setStatus("resolving")
    timer.current = window.setTimeout(() => setStatus(next), 700)
  }
  const decline = () => {
    window.clearTimeout(timer.current)
    setStatus("declined")
  }
  const approved = status === "approved"
  return (
    <ActionApproval
      status={status}
      choice="approve"
      summary="Schedule the New Year's Eve post"
      title="Schedule on Instagram for Tuesday at 18:30"
      audience="Visible to 12.4K followers"
      approveLabel="Schedule post"
      denyLabel="Not now"
      onApprove={() => answer("approved")}
      onDeny={decline}
      announcement={approved ? "Post scheduled." : undefined}
      resolution={
        <>
          <ApprovalRecord
            status={approved ? "approved" : "rejected"}
            action="schedule the post"
          />
          {approved && (
            <ActionReceipt>
              Scheduled on Instagram for Tue, Dec 29, 18:30
            </ActionReceipt>
          )}
        </>
      }
    >
      <ApprovalPost
        images={photos.filter((photo) => chosen.includes(photo.id))}
        icon={IconBrandInstagram}
        meta="@hightideinn · Feed"
        caption="The most beautiful New Year's Eve on the island is seen from our deck. 3 rooms left: book through the link in bio."
      />
    </ActionApproval>
  )
}
