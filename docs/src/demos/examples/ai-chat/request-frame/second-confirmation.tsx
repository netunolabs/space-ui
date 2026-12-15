import { IconAlertTriangle, IconCoin } from "@tabler/icons-react"
import { useState } from "react"

import { formatCurrency } from "@/components/ui/ai-chat/chat-format"
import { IconBox } from "@/components/ui/ai-chat/icon-box"
import {
  RequestActions,
  RequestButton,
  RequestCard,
  RequestDescription,
  RequestFrame,
  RequestNote,
  RequestTitle,
  useConfirmedAction,
} from "@/components/ui/ai-chat/request-frame"

type Answer = "pending" | "raised" | "kept"

const currentDaily = 1_200
const proposedDaily = 3_000
const secondYesAbove = 2_000

const brl = (value: number) => formatCurrency(value, { cents: false })

const records: Record<Answer, string> = {
  pending: "",
  raised: `Verba do Kit Natal aumentada para ${brl(proposedDaily)} por dia`,
  kept: `Verba do Kit Natal mantida em ${brl(currentDaily)} por dia`,
}

export default function RequestFrameSecondConfirmation() {
  const [answer, setAnswer] = useState<Answer>("pending")
  const [raise, dialog] = useConfirmedAction(
    proposedDaily > secondYesAbove
      ? {
          title: `Aumentar a verba para ${brl(proposedDaily)} por dia?`,
          description: `A campanha pode gastar até ${brl(proposedDaily * 7)} por semana a partir de hoje.`,
          confirmLabel: "Aumentar a verba",
        }
      : undefined,
    () => setAnswer("raised"),
  )

  return (
    <div className="w-full max-w-lg">
      <RequestFrame
        slot="budget-raise"
        status={answer}
        label="Aprovação necessária"
        summary="Aumentar a verba do Kit Natal"
        resolved={answer !== "pending"}
        announcement={records[answer]}
        resolution={
          <p className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
            <IconBox icon={IconCoin} />
            {records[answer]}
          </p>
        }
      >
        <RequestTitle>Aumentar a verba do Kit Natal</RequestTitle>
        <RequestDescription>
          De {brl(currentDaily)} para {brl(proposedDaily)} por dia, até o Natal
        </RequestDescription>
        <RequestCard className="grid grid-cols-2 gap-2 px-3 py-2.5 text-[13px]">
          <span className="text-muted-foreground">Custo por compra hoje</span>
          <span className="text-right tabular-nums">R$ 18,40</span>
          <span className="text-muted-foreground">
            Compras a mais, previstas
          </span>
          <span className="text-right tabular-nums">+ 95 por semana</span>
        </RequestCard>
        <RequestNote icon={IconAlertTriangle} tone="warning" className="mt-2.5">
          Acima de {brl(secondYesAbove)} por dia, a Lumi pede uma segunda
          confirmação.
        </RequestNote>
        <RequestActions
          start={
            <RequestButton look="ghost" onClick={() => setAnswer("kept")}>
              Manter {brl(currentDaily)}
            </RequestButton>
          }
        >
          <RequestButton look="primary" onClick={raise}>
            Aumentar
          </RequestButton>
        </RequestActions>
        {dialog}
      </RequestFrame>
    </div>
  )
}
