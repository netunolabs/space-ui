import { useState } from "react"

import {
  type CopyDecisions,
  CopyReview,
  type CopySegment,
} from "@/components/ui/ai-chat/copy-review"
import { Button } from "@/components/ui/button"

const firstDraft: CopySegment[] = [
  "The Vitamin C serum ",
  {
    id: "promise",
    remove: "gets rid of dark spots",
    insert: "helps even out skin tone",
    reason: "Banned promise of results",
  },
  " in 4 weeks. Get yours through the link in bio.",
]

const secondDraft: CopySegment[] = [
  "The Vitamin C serum helps even out skin tone in 4 weeks. ",
  {
    id: "call-to-action",
    remove: "Click the link!",
    insert: "Get yours through the link in bio.",
    reason: "Brand voice",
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
        label="Review of the Vitamin C serum caption"
        segments={drafts[draft]}
        value={decisions}
        onValueChange={setDecisions}
        stale={stale}
        onReviewAgain={reviewAgain}
        className="w-full"
      />
      <Button size="compact" variant="outline" onClick={() => setStale(true)}>
        Edit the post caption
      </Button>
    </div>
  )
}
