import { IconBrandInstagram, IconTargetArrow } from "@tabler/icons-react"

import {
  ActionApproval,
  type ApprovalChoice,
  ApprovalPost,
  type ApprovalStatus,
} from "@/components/ui/ai-chat/action-approval"
import { ActionReceipt } from "@/components/ui/ai-chat/action-receipt"
import {
  AgentMessage,
  AgentMessageActions,
} from "@/components/ui/ai-chat/agent-message"
import {
  type MetricStat,
  MetricsBlock,
} from "@/components/ui/ai-chat/metrics-block"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"
import { StepsSummary } from "@/components/ui/ai-chat/steps-summary"
import { TurnSummary } from "@/components/ui/ai-chat/turn-summary"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { WorkRow } from "@/components/ui/ai-chat/work-row"

export const NOW = "2026-12-10T16:05:00-03:00"

const week: MetricStat[] = [
  {
    label: "Spent",
    value: 3150,
    previous: 2980,
    kind: "currency",
    exact: "$3,150.00, Dec 3 – 9",
  },
  {
    label: "Purchases",
    value: 214,
    previous: 167,
    kind: "number",
    better: "up",
  },
  {
    label: "Cost per purchase",
    value: 14.72,
    previous: 17.84,
    kind: "currency-cents",
    better: "down",
    definition: "Cost per purchase: the amount spent divided by the purchases.",
  },
  {
    label: "Return",
    value: 4.2,
    previous: 3.6,
    kind: "number",
    better: "up",
    change: "absolute",
    exact: "$4.20 in revenue for every $1",
  },
]

const intro =
  "The week closed better than the last one: more purchases and a cost per purchase 17% lower. Cart remarketing drove the result."

const ad = {
  src: "/scenery/calm-sea.jpg",
  alt: "Calm sea at dusk with a sailboat in the distance",
}

type OpeningTurnProps = {
  approval: ApprovalStatus
  choice?: ApprovalChoice
  activatedAt?: string
  onApprove: () => void
  onDeny: () => void
}

export function OpeningTurn({
  approval,
  choice,
  activatedAt,
  onApprove,
  onDeny,
}: OpeningTurnProps) {
  return (
    <>
      <UserMessage
        headingLevel={2}
        text="How did the holiday ads do this week? If we can sell more, suggest the next step."
      />
      <TurnSummary duration={41}>
        <StepsSummary
          segments={[
            { verb: "Checked", object: "3 campaigns on Meta Ads" },
            { verb: "Compared", object: "with last week" },
          ]}
        />
        <WorkRow
          icon={IconTargetArrow}
          verb="Built"
          object="a free shipping ad"
          duration={12}
        />
      </TurnSummary>
      <AgentMessage
        agentName="Paid media"
        hue="tide"
        headingLevel={2}
        actions={
          <AgentMessageActions
            reveal="always"
            text={intro}
            time={NOW}
            now={NOW}
          />
        }
      >
        <p>{intro}</p>
        <MetricsBlock
          title="Holiday 2026 · Dec 3 – 9"
          platforms={["meta"]}
          stats={week}
          updatedAt="2026-12-10T15:40:00-03:00"
          now={NOW}
        />
        <p>
          To build on that, I made a free shipping ad for people who left their
          cart. It only goes live with your approval:
        </p>
        <ActionApproval
          status={approval}
          choice={choice}
          summary="Activate the free shipping ad"
          title="Activate the ad on Meta Ads at $150 a day"
          audience="To 38,000 people who left their cart"
          approveLabel="Activate ad"
          denyLabel="Not now"
          onApprove={onApprove}
          onDeny={onDeny}
          announcement={approval === "approved" ? "Ad activated." : undefined}
          resolution={
            approval === "approved" ? (
              <>
                <ApprovalRecord status="approved" action="activate the ad" />
                <ActionReceipt>
                  Ad live on Meta Ads at {activatedAt}
                </ActionReceipt>
              </>
            ) : (
              <ApprovalRecord status="rejected" action="activate the ad" />
            )
          }
        >
          <ApprovalPost
            images={[ad]}
            icon={IconBrandInstagram}
            meta="@lumicosmetics · Ad in the feed and Stories"
            caption="Free shipping on the Holiday Kit until Sunday. The gift arrives in 2 days, already wrapped."
          />
        </ActionApproval>
      </AgentMessage>
    </>
  )
}
