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
  approved: "Publicado no Instagram.",
  rejected: "Recusado. O Reels não foi publicado.",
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
        label="Aprovação necessária"
        summary="Publicar o Reels de presentes"
        busy={sending}
        error={
          stage === "failed" &&
          "O Instagram não respondeu e nada foi publicado. Tente de novo."
        }
        resolved={stage === "approved" || stage === "rejected"}
        announcement={announcements[stage]}
        resolution={
          (stage === "approved" || stage === "rejected") && (
            <ApprovalRecord
              status={stage}
              action="publicar o Reels de presentes"
            />
          )
        }
      >
        <RequestTitle>Publicar o Reels de presentes agora</RequestTitle>
        <RequestDescription>
          No Instagram da @lumicosmeticos, para 12,4 mil seguidores
        </RequestDescription>
        <RequestActions
          start={
            <RequestButton
              look="ghost"
              disabled={sending}
              onClick={() => setStage("rejected")}
            >
              Agora não
            </RequestButton>
          }
        >
          <RequestButton
            look="primary"
            icon={IconBrandInstagram}
            busy={sending}
            onClick={publish}
          >
            {stage === "failed" ? "Tentar de novo" : "Publicar"}
          </RequestButton>
        </RequestActions>
      </RequestFrame>
    </div>
  )
}
