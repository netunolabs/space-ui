import { useState } from "react"

import { ChatProse } from "@/components/ui/ai-chat/chat-prose"
import {
  PlanReview,
  type PlanStatus,
} from "@/components/ui/ai-chat/plan-review"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"

const weeks = [
  {
    title: "Week 1, Jan 5 – 11",
    posts: [
      "Mon: carousel with the post-holiday skin routine",
      "Wed: serum Reel with before and after",
      "Fri: Stories poll about the year's skincare goal",
    ],
  },
  {
    title: "Week 2, Jan 12 – 18",
    posts: [
      "Mon: post with our partner dermatologist",
      "Wed: Reel on 3 common summer mistakes",
      "Fri: question box in Stories",
    ],
  },
  {
    title: "Week 3, Jan 19 – 25",
    posts: [
      "Mon: tinted sunscreen carousel",
      "Wed: Reel of customers with the Holiday Kit",
      "Fri: clearance post for the December stock",
    ],
  },
  {
    title: "Week 4, Jan 26 – 31",
    posts: [
      "Mon: behind the scenes at the factory in a Reel",
      "Wed: carousel with the month's best sellers",
      "Fri: announcement of the February launch",
    ],
  },
]

export default function PlanReviewLongPlan() {
  const [status, setStatus] = useState<PlanStatus>("pending")

  return (
    <div className="w-full max-w-xl">
      <PlanReview
        status={status}
        summary="January calendar, 12 posts"
        title="Can I schedule the January calendar?"
        planLabel="January calendar"
        impact="Will schedule 12 posts on Instagram @lumicosmetics, always at 18:00"
        approveLabel="Schedule 12 posts"
        adjustLabel="Change the calendar"
        onApprove={() => setStatus("approved")}
        onAdjust={() => setStatus("adjusting")}
        resolution={
          <ApprovalRecord
            status="approved"
            action="schedule 12 posts for January"
          />
        }
      >
        <ChatProse>
          {weeks.map((week) => (
            <section key={week.title}>
              <p>
                <strong>{week.title}</strong>
              </p>
              <ol>
                {week.posts.map((post) => (
                  <li key={post}>{post}</li>
                ))}
              </ol>
            </section>
          ))}
        </ChatProse>
      </PlanReview>
    </div>
  )
}
