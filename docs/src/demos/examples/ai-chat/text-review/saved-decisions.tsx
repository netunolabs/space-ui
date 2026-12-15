import { useState } from "react"

import {
  type CopyDecisions,
  CopyReview,
  type CopySegment,
} from "@/components/ui/ai-chat/copy-review"
import { Button } from "@/components/ui/button"

const adCopy: CopySegment[] = [
  "Você esqueceu ",
  {
    id: "plural",
    remove: "seus produto",
    insert: "seus produtos",
    reason: "Concordância",
  },
  " no carrinho. ",
  {
    id: "oferta",
    remove: "Aproveite o desconto imperdível!",
    insert: "Use o cupom VOLTA10 e ganhe 10% na primeira compra.",
    reason: "Promessa vaga: diga a oferta",
  },
  " Válido até ",
  {
    id: "data",
    remove: "domingo",
    insert: "domingo, 20/12",
    reason: "Data sem dia do mês",
  },
  ".",
]

export default function TextReviewSavedDecisions() {
  const [decisions, setDecisions] = useState<CopyDecisions>({
    plural: "accepted",
  })
  const decided = Object.keys(decisions).length

  return (
    <div className="grid w-full max-w-2xl justify-items-start gap-2">
      <CopyReview
        label="Revisão do anúncio de carrinho abandonado"
        segments={adCopy}
        value={decisions}
        onValueChange={setDecisions}
        className="w-full"
      />
      <Button
        size="compact"
        variant="outline"
        disabled={decided === 0}
        focusableWhenDisabled
        onClick={() => setDecisions({})}
      >
        Recomeçar a revisão
      </Button>
    </div>
  )
}
