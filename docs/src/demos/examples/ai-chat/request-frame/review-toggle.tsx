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
  { value: "changes", label: "Alterações" },
  { value: "final", label: "Texto final" },
] as const

export default function RequestFrameReviewToggle() {
  const [view, setView] = useState<View>("changes")
  const [answer, setAnswer] = useState<Answer>("pending")

  return (
    <div className="w-full max-w-lg">
      <RequestFrame
        slot="caption-review"
        status={answer}
        label="Revisão de legenda"
        summary="Carrossel do Kit Natal"
        meta="pedida há 2 h"
        note={
          <>
            <IconDeviceFloppy aria-hidden="true" stroke={1.75} />
            Rascunho salvo
          </>
        }
        resolved={answer !== "pending"}
        announcement={answer === "approved" ? "Legenda aprovada." : ""}
        resolution={
          answer !== "pending" && (
            <ApprovalRecord status={answer} action="usar a legenda revisada" />
          )
        }
      >
        <RequestTitle>O revisor sugeriu 2 trocas na legenda</RequestTitle>
        <RequestCard>
          <div className="flex items-center justify-between gap-2 border-b border-border-subtle py-1 pr-1 pl-3 text-xs text-muted-foreground">
            Legenda do carrossel
            <QuietToggle
              label="Mostrar"
              value={view}
              onValueChange={setView}
              options={views}
            />
          </div>
          <p className="px-3 py-2.5 text-[13px] leading-5">
            {view === "changes" ? (
              <>
                O presente{" "}
                <del className="text-status-danger-text">perfeito</del>{" "}
                <ins className="text-status-success-text no-underline">
                  que cuida
                </ins>{" "}
                chegou: Kit Natal com frete grátis{" "}
                <ins className="text-status-success-text no-underline">
                  até 20 de dezembro
                </ins>
                .
              </>
            ) : (
              "O presente que cuida chegou: Kit Natal com frete grátis até 20 de dezembro."
            )}
          </p>
        </RequestCard>
        <RequestActions
          start={
            <RequestButton look="ghost" onClick={() => setAnswer("rejected")}>
              Manter a original
            </RequestButton>
          }
        >
          <RequestButton look="primary" onClick={() => setAnswer("approved")}>
            Aprovar legenda
          </RequestButton>
        </RequestActions>
      </RequestFrame>
    </div>
  )
}
