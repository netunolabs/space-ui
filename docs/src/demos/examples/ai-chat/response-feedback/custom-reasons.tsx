import { useState } from "react"

import {
  AgentMessage,
  AgentMessageActions,
} from "@/components/ui/ai-chat/agent-message"
import {
  FeedbackPanel,
  type FeedbackReason,
  type FeedbackSubmission,
  FeedbackThumbs,
  ResponseFeedback,
} from "@/components/ui/ai-chat/response-feedback"

const adsReasons: FeedbackReason[] = [
  { value: "wrong-audience", label: "Wrong audience" },
  { value: "budget-too-high", label: "Budget too high" },
  { value: "off-brand", label: "Off-brand creative", brandGuide: true },
  { value: "other", label: "Other" },
]

const plan =
  "I suggest splitting this week's $3,000.00 into two ad sets: 60% for people who visited the site in the last 30 days and 40% for an audience similar to past buyers."

export default function ResponseFeedbackCustomReasons() {
  const [saved, setSaved] = useState<FeedbackSubmission | null>(null)

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <ResponseFeedback
        reasons={adsReasons}
        brandGuideHref="#brand"
        onSubmit={setSaved}
        onUndo={() => setSaved(null)}
      >
        <AgentMessage
          agentName="Ads manager"
          actions={
            <AgentMessageActions
              reveal="always"
              text={plan}
              feedback={<FeedbackThumbs />}
            />
          }
        >
          <p>{plan}</p>
        </AgentMessage>
        <FeedbackPanel className="mx-2" />
      </ResponseFeedback>
      {saved && (
        <dl className="mx-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-lg bg-surface-recessed p-3 font-mono text-xs">
          <dt className="text-muted-foreground">reasons</dt>
          <dd>{saved.reasons.join(", ") || "none"}</dd>
          <dt className="text-muted-foreground">comment</dt>
          <dd>{saved.comment || "empty"}</dd>
        </dl>
      )}
    </div>
  )
}
