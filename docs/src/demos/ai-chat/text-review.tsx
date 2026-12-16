import { useEffect, useRef, useState } from "react"

import {
  CopyReview,
  type CopySegment,
} from "@/components/ui/ai-chat/copy-review"

const caption: CopySegment[] = [
  {
    id: "verb",
    remove: "Treats",
    insert: "Treat",
    reason: "Agreement",
  },
  " the people you love to the Lumi Holiday Kit: serum, moisturizer and face mask in an exclusive pouch. It comes with ",
  {
    id: "shipping",
    remove: "free shipping",
    insert: "shipping at no cost",
    reason: "Term banned in the brand guide: free",
  },
  " across Brazil until Dec 20. ",
  {
    id: "tone",
    remove: "Hurry, it won't last!",
    insert: "Only a few left.",
    reason: "Brand voice",
  },
]

export default function TextReviewDemo() {
  const [appliedAt, setAppliedAt] = useState<Date>()
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const apply = () =>
    new Promise<void>((resolve) => {
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => {
        setAppliedAt(new Date())
        resolve()
      }, 800)
    })

  return (
    <CopyReview
      label="Holiday Kit caption review"
      segments={caption}
      appliedAt={appliedAt}
      onApply={apply}
      className="w-full max-w-2xl"
    />
  )
}
