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
  "Kit Natal Lumi: presente que cuida de quem você ama, com frete grátis e entrega em até 2 dias úteis. #presentedenatal"

function sendFeedback(_feedback: FeedbackSubmission) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, 800))
}

export default function ResponseFeedbackDemo() {
  return (
    <div className="w-full max-w-xl">
      <ResponseFeedback onSubmit={sendFeedback} brandGuideHref="#guia-da-marca">
        <AgentMessage
          agentName="Revisor de textos"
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
