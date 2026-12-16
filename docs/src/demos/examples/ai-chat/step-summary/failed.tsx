import { IconBrandInstagram, IconCalendarTime } from "@tabler/icons-react"

import { StepsSummary } from "@/components/ui/ai-chat/steps-summary"
import { WorkRow, WorkRowLines } from "@/components/ui/ai-chat/work-row"

const scheduled = [
  { post: "Gift guide carousel", when: "Mon, Dec 15" },
  { post: "One-minute wrapping Reel", when: "Wed, Dec 17" },
  { post: "Last days of free shipping post", when: "Fri, Dec 19" },
]

export default function StepsSummaryFailed() {
  return (
    <StepsSummary
      className="w-full max-w-xl"
      status="error"
      failed={1}
      segments={[
        { verb: "Scheduled", object: "3 posts" },
        { verb: "Published", object: "2 Stories" },
      ]}
    >
      {scheduled.map((item) => (
        <WorkRow
          key={item.post}
          icon={IconCalendarTime}
          verb="Scheduled the"
          object={`${item.post} for ${item.when}`}
          duration={2}
        />
      ))}
      <WorkRow
        icon={IconBrandInstagram}
        verb="Published the"
        object="Holiday countdown Story"
        duration={4}
      />
      <WorkRow
        icon={IconBrandInstagram}
        verb="Publish the"
        object="Factory tour Story"
        status="error"
        duration={6}
      >
        <WorkRowLines>
          <p>
            Instagram rejected the video: it is 75 seconds long, and Stories
            take up to 60.
          </p>
        </WorkRowLines>
      </WorkRow>
    </StepsSummary>
  )
}
