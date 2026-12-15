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
    id: "mar",
    src: "/scenery/calm-sea.jpg",
    alt: "Mar calmo no fim da tarde, com um veleiro ao longe",
  },
  {
    id: "arco",
    src: "/scenery/natural-arch.jpg",
    alt: "Arco de pedra sobre a água azul",
  },
  {
    id: "terracos",
    src: "/scenery/white-terraces.jpg",
    alt: "Terraços claros descendo até um lago",
  },
  {
    id: "noite",
    src: "/scenery/twilight.jpg",
    alt: "Céu vermelho refletido na água depois do pôr do sol",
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
        prompt="Festa no deque à beira-mar, luz de fim de tarde"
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
      summary="Agendar o post do Réveillon"
      title="Agendar no Instagram para terça, às 18h30"
      audience="Visível para 12,4 mil seguidores"
      approveLabel="Agendar post"
      denyLabel="Agora não"
      onApprove={() => answer("approved")}
      onDeny={decline}
      announcement={approved ? "Post agendado." : undefined}
      resolution={
        <>
          <ApprovalRecord
            status={approved ? "approved" : "rejected"}
            action="agendar o post"
          />
          {approved && (
            <ActionReceipt>
              Agendado no Instagram para ter, 29 dez, 18:30
            </ActionReceipt>
          )}
        </>
      }
    >
      <ApprovalPost
        images={photos.filter((photo) => chosen.includes(photo.id))}
        icon={IconBrandInstagram}
        meta="@pousadamarealta · Feed"
        caption="A virada mais bonita da ilha é vista do nosso deque. Restam 3 quartos: reserve pelo link da bio."
      />
    </ActionApproval>
  )
}
