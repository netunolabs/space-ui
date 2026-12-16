import { IconChartBar, IconMessageCircle } from "@tabler/icons-react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { StepsSummary } from "@/components/ui/ai-chat/steps-summary"
import { WorkRow } from "@/components/ui/ai-chat/work-row"

const posts = [
  { name: "Holiday Kit carousel", seconds: 2 },
  { name: "Evening routine Reel", seconds: 2 },
  { name: "Serum C post" },
  { name: "Gift in 3 steps Reel", seconds: 3 },
  { name: "Gift guide carousel", seconds: 2 },
  { name: "Factory tour post" },
]

export default function StepsSummaryDemo() {
  return (
    <div className="w-full max-w-xl">
      <StepsSummary
        segments={[
          { verb: "Read", object: "48 comments" },
          { verb: "Checked", object: "metrics for 6 posts" },
        ]}
      >
        <WorkRow
          icon={IconMessageCircle}
          verb="Read"
          object="48 comments on the Holiday Kit carousel"
          duration={3}
        />
        {posts.map((post) => (
          <WorkRow
            key={post.name}
            icon={IconChartBar}
            verb="Checked metrics for"
            object={post.name}
            duration={post.seconds}
          />
        ))}
      </StepsSummary>
      <AgentMessage agentName="Community manager" hue="uranus">
        <p>
          The Holiday Kit comments look good: 41 compliments, 5 questions about
          delivery and 2 complaints about price. I set the 5 questions aside to
          answer today.
        </p>
      </AgentMessage>
    </div>
  )
}
