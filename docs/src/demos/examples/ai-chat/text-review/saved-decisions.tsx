import { useState } from "react"

import {
  type CopyDecisions,
  CopyReview,
  type CopySegment,
} from "@/components/ui/ai-chat/copy-review"
import { Button } from "@/components/ui/button"

const adCopy: CopySegment[] = [
  "You left ",
  {
    id: "plural",
    remove: "these product",
    insert: "these products",
    reason: "Plural form",
  },
  " in your cart. ",
  {
    id: "offer",
    remove: "Enjoy this unmissable discount!",
    insert: "Use the code COMEBACK10 and get 10% off your first purchase.",
    reason: "Vague promise: state the offer",
  },
  " Valid until ",
  {
    id: "date",
    remove: "Sunday",
    insert: "Sunday, Dec 20",
    reason: "Date without the day of the month",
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
        label="Review of the abandoned cart ad"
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
        Restart the review
      </Button>
    </div>
  )
}
