import { IconCalendarTime } from "@tabler/icons-react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { ReasoningRow } from "@/components/ui/ai-chat/reasoning-row"
import { StepsSummary } from "@/components/ui/ai-chat/steps-summary"
import { TurnSummary } from "@/components/ui/ai-chat/turn-summary"
import { WorkRow } from "@/components/ui/ai-chat/work-row"

export default function TurnSummaryDemo() {
  return (
    <div className="w-full max-w-xl">
      <TurnSummary duration={88}>
        <ReasoningRow duration={4}>
          <p>
            Six posts in the week, without repeating a format on consecutive
            days. Thursday and Friday evenings bring more saves.
          </p>
        </ReasoningRow>
        <StepsSummary
          segments={[
            { verb: "Read", object: "32 posts from @lumicosmetics" },
            { verb: "Checked", object: "metrics for 12 posts" },
          ]}
        />
        <StepsSummary
          segments={[
            { verb: "Searched", object: "3 terms" },
            { verb: "Opened", object: "5 pages" },
          ]}
        />
        <WorkRow
          icon={IconCalendarTime}
          verb="Built"
          object="the calendar for Dec 14 – 20"
          duration={21}
        />
      </TurnSummary>
      <AgentMessage agentName="Community manager" hue="uranus">
        <p>
          Done. I built the calendar for December 14 to 20 with 6 posts: 3
          carousels, 2 Reels and 1 Holiday Kit post.
        </p>
      </AgentMessage>
    </div>
  )
}
