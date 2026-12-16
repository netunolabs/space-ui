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

const usd = (value: number) => formatCurrency(value, { cents: false })

const records: Record<Answer, string> = {
  pending: "",
  raised: `Holiday Kit budget raised to ${usd(proposedDaily)} a day`,
  kept: `Holiday Kit budget kept at ${usd(currentDaily)} a day`,
}

export default function RequestFrameSecondConfirmation() {
  const [answer, setAnswer] = useState<Answer>("pending")
  const [raise, dialog] = useConfirmedAction(
    proposedDaily > secondYesAbove
      ? {
          title: `Raise the budget to ${usd(proposedDaily)} a day?`,
          description: `The campaign can spend up to ${usd(proposedDaily * 7)} a week starting today.`,
          confirmLabel: "Raise the budget",
        }
      : undefined,
    () => setAnswer("raised"),
  )

  return (
    <div className="w-full max-w-lg">
      <RequestFrame
        slot="budget-raise"
        status={answer}
        label="Approval needed"
        summary="Raise the Holiday Kit budget"
        resolved={answer !== "pending"}
        announcement={records[answer]}
        resolution={
          <p className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
            <IconBox icon={IconCoin} />
            {records[answer]}
          </p>
        }
      >
        <RequestTitle>Raise the Holiday Kit budget</RequestTitle>
        <RequestDescription>
          From {usd(currentDaily)} to {usd(proposedDaily)} a day, until the
          holidays
        </RequestDescription>
        <RequestCard className="grid grid-cols-2 gap-2 px-3 py-2.5 text-[13px]">
          <span className="text-muted-foreground">Cost per purchase today</span>
          <span className="text-right tabular-nums">$18.40</span>
          <span className="text-muted-foreground">
            Extra purchases, forecast
          </span>
          <span className="text-right tabular-nums">+ 95 a week</span>
        </RequestCard>
        <RequestNote icon={IconAlertTriangle} tone="warning" className="mt-2.5">
          Above {usd(secondYesAbove)} a day, Lumi asks for a second
          confirmation.
        </RequestNote>
        <RequestActions
          start={
            <RequestButton look="ghost" onClick={() => setAnswer("kept")}>
              Keep {usd(currentDaily)}
            </RequestButton>
          }
        >
          <RequestButton look="primary" onClick={raise}>
            Raise
          </RequestButton>
        </RequestActions>
        {dialog}
      </RequestFrame>
    </div>
  )
}
