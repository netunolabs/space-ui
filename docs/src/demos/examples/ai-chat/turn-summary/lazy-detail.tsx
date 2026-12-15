import { IconSend } from "@tabler/icons-react"
import { useState } from "react"

import { StepsSummary } from "@/components/ui/ai-chat/steps-summary"
import {
  type TurnDetail,
  TurnSummary,
} from "@/components/ui/ai-chat/turn-summary"
import { WorkRow } from "@/components/ui/ai-chat/work-row"
import { Field, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"

export default function TurnSummaryLazyDetail() {
  const [detail, setDetail] = useState<TurnDetail>("idle")
  const [failNext, setFailNext] = useState(true)

  const fetchDetail = () => {
    setDetail("loading")
    window.setTimeout(() => {
      setDetail(failNext ? "error" : "ready")
      setFailNext(false)
    }, 900)
  }

  return (
    <div className="grid w-full max-w-xl gap-4">
      <Field>
        <Switch checked={failNext} onCheckedChange={setFailNext} />
        <FieldLabel>Falhar na próxima busca</FieldLabel>
      </Field>
      <TurnSummary duration={203} detail={detail} onLoad={fetchDetail}>
        <StepsSummary
          segments={[
            { verb: "Leu", object: "64 comentários" },
            { verb: "Separou", object: "9 perguntas sobre entrega" },
          ]}
        />
        <WorkRow
          icon={IconSend}
          verb="Respondeu"
          object="as 9 perguntas, com o prazo de cada região"
          duration={47}
        />
      </TurnSummary>
    </div>
  )
}
