import { IconBrandInstagram, IconMessageCircle } from "@tabler/icons-react"
import * as React from "react"

import { sampleImages } from "../../.storybook/samples"
import {
  ActionApproval,
  ApprovalPost,
  type ApprovalStatus,
} from "../action-approval"
import { ActionReceipt } from "../action-receipt"
import { AgentMessage } from "../agent-message"
import { ChatTime } from "../chat-time"
import { MetricsBlock } from "../metrics-block"
import { NewMessagesDivider } from "../new-messages-divider"
import { PlatformQuery, PlatformQueryTable } from "../platform-query"
import { ReasoningRow } from "../reasoning-row"
import { ApprovalRecord, type ApprovalRecordStatus } from "../request-record"
import { StepsSummary } from "../steps-summary"
import { UserMessage, UserMessageActions } from "../user-message"
import { WebSearch } from "../web-search"
import { WorkRow } from "../work-row"
import { ScenePost, SceneReply } from "./chat-scene"
import {
  APPROVAL,
  CAROUSEL_STATS,
  EARLIER,
  NOW,
  QUERY_COLUMNS,
  QUERY_PARAMS,
  QUERY_ROWS,
  REASONING,
  REPLY,
  REQUEST,
  WEB_PAGE,
  WEB_QUERIES,
} from "./conversation-data"

type TimelineEntry =
  | { id: string; kind: "message"; text: string }
  | { id: string; kind: "receipt" }

const AGENT = "Community manager"

/* Yesterday, today's request and the divider: the agent worked while the person was away. */
function CaptionRequest() {
  return (
    <>
      <UserMessage text={EARLIER.question} />
      <AgentMessage agentName={AGENT}>
        <p>{EARLIER.answer}</p>
      </AgentMessage>
      <ChatTime
        date={EARLIER.at}
        format="relative"
        now={NOW}
        className="px-2"
      />
      <UserMessage
        text={REQUEST}
        actions={
          <UserMessageActions
            text={REQUEST}
            time="2026-12-10T14:20:00-03:00"
            now={NOW}
          />
        }
      />
      <NewMessagesDivider />
    </>
  )
}

const queryVerb = {
  running: "Checking metrics on Instagram",
  done: "Checked metrics on Instagram",
  failed: "Check metrics on Instagram",
}

function CaptionWork() {
  return (
    <>
      <WorkRow
        icon={IconMessageCircle}
        verb="Read"
        object="48 comments on yesterday's post"
        duration={3}
      />
      <PlatformQuery
        platform="instagram"
        verb={queryVerb}
        object="@lumicosmetics, last 30 days"
        duration={4}
        params={QUERY_PARAMS}
        resultLabel="Instagram query result"
        result={
          <PlatformQueryTable
            label="Table: posts with the most reach"
            columns={QUERY_COLUMNS}
            rows={QUERY_ROWS}
          />
        }
      />
      <StepsSummary
        segments={[
          {
            verb: { running: "Searching", done: "Searched" },
            object: "2 terms",
          },
          { verb: { running: "Opening", done: "Opened" }, object: "1 page" },
        ]}
      >
        {WEB_QUERIES.map((query) => (
          <WebSearch key={query} query={query} duration={2} />
        ))}
        <WebSearch url={WEB_PAGE} duration={1} />
      </StepsSummary>
      <ReasoningRow duration={6}>
        <p>{REASONING}</p>
      </ReasoningRow>
    </>
  )
}

const replyText = [REPLY.intro, REPLY.post, ...REPLY.options, REPLY.close].join(
  "\n\n",
)

function CaptionReply() {
  return (
    <SceneReply agentName={AGENT} text={replyText}>
      <p>{REPLY.intro}</p>
      <MetricsBlock
        title="Carousels on Instagram"
        platforms={[]}
        stats={CAROUSEL_STATS}
        defaultPeriod="30d"
        now={NOW}
        updatedAt="2026-12-10T14:30:00-03:00"
        link={{ label: "Open on Instagram", href: "https://instagram.com/" }}
      />
      <p>{REPLY.post}</p>
      <ScenePost compact />
      <ol>
        {REPLY.options.map((option) => (
          <li key={option}>{option}</li>
        ))}
      </ol>
      <p>{REPLY.close}</p>
    </SceneReply>
  )
}

const recordStatus: Partial<Record<ApprovalStatus, ApprovalRecordStatus>> = {
  approved: "approved",
  declined: "rejected",
}

/* The request stays in the conversation as a record; what the person said later goes below it, in order. */
function CaptionTurn({
  approval,
  timeline,
}: {
  approval: ApprovalStatus
  timeline: TimelineEntry[]
}) {
  return (
    <>
      <CaptionRequest />
      <CaptionWork />
      <CaptionReply />
      <ApprovalRecord
        status={recordStatus[approval] ?? "waiting"}
        action={APPROVAL.action}
      />
      {timeline.map((entry) =>
        entry.kind === "message" ? (
          <UserMessage key={entry.id} text={entry.text} />
        ) : (
          <ActionReceipt
            key={entry.id}
            meta="Approved by you"
            link={{ href: "https://instagram.com/", label: "View post" }}
            announce
          >
            Published on Instagram
          </ActionReceipt>
        ),
      )}
    </>
  )
}

const [, , , peak, , , , arch] = sampleImages

type CaptionApprovalProps = {
  status: ApprovalStatus
  defaultOpen: boolean
  onAnswer: (approved: boolean) => void
}

function CaptionApproval({
  status,
  defaultOpen,
  onAnswer,
}: CaptionApprovalProps) {
  const [choice, setChoice] = React.useState<"approve" | "deny">()
  return (
    <ActionApproval
      summary={APPROVAL.summary}
      title={APPROVAL.title}
      audience={APPROVAL.audience}
      approveLabel="Publish 1 post"
      denyLabel="Don't publish"
      status={status}
      choice={choice}
      defaultOpen={defaultOpen}
      onApprove={() => {
        setChoice("approve")
        onAnswer(true)
      }}
      onDeny={() => {
        setChoice("deny")
        onAnswer(false)
      }}
    >
      <ApprovalPost
        images={[arch, peak]}
        icon={IconBrandInstagram}
        meta="@lumicosmetics · Carousel with 2 photos"
        caption={APPROVAL.caption}
      />
    </ActionApproval>
  )
}

export type { TimelineEntry }
export { CaptionApproval, CaptionTurn }
