import { IconCalendarCheck, IconCalendarPlus } from "@tabler/icons-react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { ChatProse } from "@/components/ui/ai-chat/chat-prose"
import {
  type CalendarMove,
  type CalendarPost,
  ContentCalendar,
} from "@/components/ui/ai-chat/content-calendar"
import {
  PlanReview,
  type PlanStatus,
} from "@/components/ui/ai-chat/plan-review"
import { PostPreview } from "@/components/ui/ai-chat/post-preview"
import { ApprovalRecord } from "@/components/ui/ai-chat/request-record"
import { StepsSummary } from "@/components/ui/ai-chat/steps-summary"
import { TurnSummary } from "@/components/ui/ai-chat/turn-summary"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { WorkRow } from "@/components/ui/ai-chat/work-row"

export const AGENT = "Social media"

const NOW = "2026-12-22T09:40:00-03:00"

const planner = { name: AGENT, hue: "saturn" as const }

const deckPhotos = [
  {
    src: "/scenery/calm-sea.jpg",
    alt: "Still sea in the late afternoon, with a sailboat near the horizon",
  },
  {
    src: "/scenery/natural-arch.jpg",
    alt: "Rock arch over blue water, seen from the inn's trail",
  },
]

export const firstWeek: CalendarPost[] = [
  {
    id: "dinner",
    date: "2026-12-28",
    time: "19:00",
    platform: "instagram",
    title: "Stories of the dinner being set up",
    agent: planner,
  },
  {
    id: "deck",
    date: "2026-12-29",
    time: "18:30",
    platform: "instagram",
    title: "New Year's Eve on the deck carousel",
    image: deckPhotos[0],
    caption: "Two photos of the deck at sunset and the booking link in bio.",
    agent: planner,
  },
  {
    id: "bonete",
    date: "2026-12-30",
    time: "08:00",
    platform: "tiktok",
    title: "Trail to Bonete beach",
    agent: planner,
  },
  {
    id: "rooms",
    date: "2026-12-30",
    time: "20:00",
    platform: "instagram",
    title: "Last 3 rooms available",
    agent: planner,
  },
  {
    id: "new-year",
    date: "2026-12-31",
    time: "12:00",
    platform: "instagram",
    title: "New Year's Eve countdown",
    agent: planner,
  },
  {
    id: "fireworks",
    date: "2027-01-01",
    time: "11:00",
    platform: "tiktok",
    title: "The fireworks seen from the deck",
    agent: planner,
  },
  {
    id: "breakfast",
    date: "2027-01-02",
    time: "09:00",
    platform: "facebook",
    title: "New Year's Day breakfast",
    status: "existing",
  },
]

const deckCaption =
  "The most beautiful New Year's Eve in Ilhabela is seen from our deck: dinner by the sea, live music and the whole ocean for the fireworks. 3 rooms left, book through the link in bio. #Ilhabela #NewYear2027"

type PlanTurnProps = {
  posts: CalendarPost[]
  status: PlanStatus
  planOpen: boolean
  onPlanOpenChange: (open: boolean) => void
  onMove: (post: CalendarPost, to: CalendarMove) => void
  onRemove: (post: CalendarPost) => void
  onApprove: () => void
  onAdjust: () => void
}

const announcements: Partial<Record<PlanStatus, string>> = {
  approved: "Plan approved. The week's posts are scheduled.",
  adjusting: "Write what to change in the plan in the message field.",
}

export function PlanTurn(props: PlanTurnProps) {
  const { posts, status } = props
  const planned = posts.filter((post) => post.status !== "existing").length
  const deck = posts.find((post) => post.id === "deck")
  const approved = status === "approved"
  return (
    <>
      <UserMessage
        headingLevel={2}
        text="Can you put together the posts for New Year's week? We still have 3 rooms available and I want to show the party on the deck."
      />
      <TurnSummary duration={52}>
        <StepsSummary
          segments={[
            { verb: "Read", object: "the reach of the December posts" },
            { verb: "Checked", object: "the New Year's Eve bookings" },
          ]}
        />
        <WorkRow
          icon={IconCalendarPlus}
          verb="Built"
          object="the calendar for Dec 28 – Jan 3"
          duration={19}
        />
      </TurnSummary>
      <AgentMessage agentName={AGENT} hue="saturn" headingLevel={2}>
        <p>
          I put together six posts for New Year's week, at the times your
          followers open the app the most. Drag a post to another day, or use
          the arrow keys, if you want to change it.
        </p>
        <ContentCalendar
          posts={posts}
          weekStart="2026-12-28"
          defaultView="week"
          headingLevel={3}
          onMove={props.onMove}
          onRemove={approved ? undefined : props.onRemove}
        />
        <p>
          Tuesday's carousel is the one that should bring in the most bookings.
          The caption is ready, and you can edit it right here:
        </p>
        <PostPreview
          handle="hightideinn"
          media={deckPhotos}
          formats={["carousel", "stories"]}
          defaultCaption={deckCaption}
          status={approved ? "scheduled" : "draft"}
          scheduledAt={deck && `${deck.date}T${deck.time}:00-03:00`}
          bestTime="Tue, 18:30"
          now={NOW}
          className="max-w-72"
        />
        <PlanReview
          status={status}
          open={props.planOpen}
          onOpenChange={props.onPlanOpenChange}
          summary={`New Year's week, ${planned} posts`}
          title="Can I schedule the week like this?"
          planLabel="Plan for the week"
          impact={`This will schedule ${planned} posts on Instagram and TikTok. None of them is boosted.`}
          announcement={announcements[status]}
          onApprove={props.onApprove}
          onAdjust={props.onAdjust}
          resolution={
            <>
              <ApprovalRecord
                status="approved"
                action="schedule the week's posts"
              />
              <WorkRow
                icon={IconCalendarCheck}
                verb="Scheduled"
                object={`${planned} posts for Dec 28 – Jan 3`}
              />
            </>
          }
        >
          <ChatProse>
            <ol>
              <li>Mon and Wed: behind the scenes, for people still deciding</li>
              <li>Tue: the deck carousel, with the booking link</li>
              <li>
                Thu and Fri: the countdown and the fireworks, on Instagram and
                TikTok
              </li>
            </ol>
          </ChatProse>
        </PlanReview>
      </AgentMessage>
    </>
  )
}
