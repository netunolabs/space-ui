import { useState } from "react"

import {
  type CopyDecisions,
  CopyReview,
  type CopySegment,
} from "@/components/ui/ai-chat/copy-review"
import { Button } from "@/components/ui/button"

const firstDraft: CopySegment[] = [
  "O sérum Vitamina C ",
  {
    id: "promessa",
    remove: "acaba com as manchas",
    insert: "ajuda a uniformizar o tom da pele",
    reason: "Promessa de resultado proibida",
  },
  " em 4 semanas. Garanta o seu no link da bio.",
]

const secondDraft: CopySegment[] = [
  "O sérum Vitamina C ajuda a uniformizar o tom da pele em 4 semanas. ",
  {
    id: "chamada",
    remove: "Clica no link!",
    insert: "Garanta o seu no link da bio.",
    reason: "Tom da marca",
  },
]

const drafts = [firstDraft, secondDraft]

export default function TextReviewPostChanged() {
  const [draft, setDraft] = useState(0)
  const [decisions, setDecisions] = useState<CopyDecisions>({})
  const [stale, setStale] = useState(false)

  const reviewAgain = () => {
    setDraft((current) => (current + 1) % drafts.length)
    setDecisions({})
    setStale(false)
  }

  return (
    <div className="grid w-full max-w-2xl justify-items-start gap-2">
      <CopyReview
        label="Revisão da legenda do sérum Vitamina C"
        segments={drafts[draft]}
        value={decisions}
        onValueChange={setDecisions}
        stale={stale}
        onReviewAgain={reviewAgain}
        className="w-full"
      />
      <Button size="compact" variant="outline" onClick={() => setStale(true)}>
        Editar a legenda do post
      </Button>
    </div>
  )
}
