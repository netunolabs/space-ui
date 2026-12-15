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
    alt: "Cânion de pedra vermelha ao entardecer",
  },
  {
    src: "/scenery/zoroaster-peak.jpg",
    alt: "Pico de rocha entre nuvens no Grand Canyon",
  },
  { src: "/scenery/twilight.jpg", alt: "Céu do crepúsculo sobre um lago" },
]

const slots = [
  {
    date: "2026-12-10",
    time: "19:00",
    reason: "pico de hoje à noite",
    activity: 0.92,
  },
  {
    date: "2026-12-11",
    time: "12:00",
    reason: "muita gente no almoço",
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
    approved: `Aprovado. ${receipt}.`,
    declined: "Recusado. Nada foi publicado.",
  }

  return (
    <div className="w-full max-w-xl">
      <ActionApproval
        status={status}
        choice={choice}
        summary="Publicar no Instagram @lumicosmeticos"
        title="Publicar no Instagram @lumicosmeticos agora"
        audience="Visível para 12,4 mil seguidores"
        approveLabel="Publicar 1 post"
        denyLabel="Não publicar"
        reasonPrompt="Não publicar. Quer dizer o motivo ao Community manager?"
        reasonPlaceholder="Por exemplo: prefiro publicar depois do Reels de amanhã"
        schedulePicker={{
          now: "2026-12-10T14:32:00-03:00",
          suggestions: slots,
        }}
        onApprove={() =>
          answer(
            "approve",
            "approved",
            `Publicado no Instagram às ${formatTime(new Date())}`,
          )
        }
        onSchedule={(slot) =>
          slot &&
          answer(
            "schedule",
            "approved",
            `Agendado no Instagram para ${formatDay(slot.date)}, ${slot.time}`,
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
              <ApprovalRecord
                status="approved"
                action="publicar no Instagram"
              />
              <ActionReceipt>{receipt}</ActionReceipt>
            </>
          ) : (
            <ApprovalRecord
              status="rejected"
              action="publicar no Instagram"
              reason={reason}
            />
          )
        }
      >
        <ApprovalPost
          images={carousel}
          icon={IconBrandInstagram}
          meta="@lumicosmeticos · Carrossel com 3 imagens"
          caption="Presenteie quem você ama com o Kit Natal Lumi: sérum, hidratante e máscara facial numa nécessaire exclusiva. #KitNatalLumi #PresenteDeNatal"
        />
      </ActionApproval>
    </div>
  )
}
