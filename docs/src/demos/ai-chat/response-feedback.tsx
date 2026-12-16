import {
  AgentMessage,
  AgentMessageActions,
} from "@/components/ui/ai-chat/agent-message"
import {
  FeedbackPanel,
  type FeedbackSubmission,
  FeedbackThumbs,
  ResponseFeedback,
} from "@/components/ui/ai-chat/response-feedback"

const caption =
  "Lumi Holiday Kit: a gift that takes care of the people you love, with free shipping and delivery within 2 business days. #holidaygift"

function sendFeedback(_feedback: FeedbackSubmission) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, 800))
}

export default function ResponseFeedbackDemo() {
  return (
    <div className="w-full max-w-xl">
      <ResponseFeedback onSubmit={sendFeedback} brandGuideHref="#brand-guide">
        <AgentMessage
          agentName="Copy editor"
          actions={
            <AgentMessageActions
              reveal="always"
              text={caption}
              time="2026-12-10T14:32:00-03:00"
              feedback={<FeedbackThumbs />}
            />
          }
        >
          <p>{caption}</p>
        </AgentMessage>
        <FeedbackPanel className="mx-2" />
      </ResponseFeedback>
    </div>
  )
}
