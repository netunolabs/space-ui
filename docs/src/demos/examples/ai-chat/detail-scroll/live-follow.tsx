import { IconTextSpellcheck } from "@tabler/icons-react"
import { useEffect, useState } from "react"

import { DetailBox } from "@/components/ui/ai-chat/detail-box"
import { WorkRow, WorkRowLines } from "@/components/ui/ai-chat/work-row"
import { Button } from "@/components/ui/button"

const reviews = [
  { post: "Evening routine Reel", change: "removed the word cheap" },
  { post: "Holiday Kit carousel", change: "cut it to 140 characters" },
  { post: "Free shipping Story", change: "added the Dec 22 deadline" },
  { post: "Serum C post", change: "switched to a lighter tone" },
  { post: "Gifts Reel", change: "no change" },
  {
    post: "Before and after carousel",
    change: "removed a promise of results",
  },
  { post: "Poll Story", change: "no change" },
  { post: "Sunscreen post", change: "corrected SPF 50 to SPF 60" },
  { post: "Men's kit Reel", change: "added the brand hashtag" },
  {
    post: "HOLIDAY10 coupon post",
    change: "added the coupon's expiration date",
  },
  { post: "Live Story", change: "changed 19:00 to 20:00" },
  {
    post: "Testimonials carousel",
    change: "asked for permission for 2 photos",
  },
  { post: "Unboxing Reel", change: "no change" },
  { post: "Secret Santa post", change: "shortened the first paragraph" },
  { post: "Countdown Story", change: "no change" },
  { post: "New Year's post", change: "changed the emoji at the end" },
]

const FIRST = 4

export default function DetailBoxFollow() {
  const [shown, setShown] = useState(FIRST)
  const [startedAt, setStartedAt] = useState(() => Date.now())
  const live = shown < reviews.length

  useEffect(() => {
    if (!live) return
    const timer = window.setTimeout(() => setShown((count) => count + 1), 700)
    return () => window.clearTimeout(timer)
  }, [live, shown])

  const restart = () => {
    setShown(FIRST)
    setStartedAt(Date.now())
  }

  return (
    <div className="flex w-full max-w-xl flex-col items-start gap-3">
      <WorkRow
        className="w-full"
        icon={IconTextSpellcheck}
        verb={{ running: "Reviewing", done: "Reviewed" }}
        object={`${shown} December captions`}
        status={live ? "running" : "done"}
        startedAt={startedAt}
        nested={false}
        defaultOpen
      >
        <DetailBox
          size="summary"
          nested
          follow={live}
          label="Captions reviewed"
        >
          <WorkRowLines>
            {reviews.slice(0, shown).map((review) => (
              <p key={review.post}>
                <b>{review.post}:</b> {review.change}
              </p>
            ))}
          </WorkRowLines>
        </DetailBox>
      </WorkRow>
      <Button size="compact" variant="outline" onClick={restart}>
        Review again
      </Button>
    </div>
  )
}
