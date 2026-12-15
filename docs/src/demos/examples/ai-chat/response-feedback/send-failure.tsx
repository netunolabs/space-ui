import { useRef } from "react"

import {
  AgentMessage,
  AgentMessageActions,
} from "@/components/ui/ai-chat/agent-message"
import {
  FeedbackPanel,
  FeedbackThumbs,
  ResponseFeedback,
} from "@/components/ui/ai-chat/response-feedback"

const hashtags = "#presentedenatal #skincare #kitnatal #lumicosmeticos"

export default function ResponseFeedbackSendFailure() {
  const attempts = useRef(0)

  const saveFeedback = () => {
    attempts.current += 1
    const firstAttempt = attempts.current === 1
    return new Promise<void>((resolve, reject) => {
      window.setTimeout(
        () => (firstAttempt ? reject(new Error("Sem conexão")) : resolve()),
        600,
      )
    })
  }

  return (
    <ResponseFeedback onSubmit={saveFeedback}>
      <div className="w-full max-w-xl">
        <AgentMessage
          agentName="Social media"
          actions={
            <AgentMessageActions
              reveal="always"
              text={hashtags}
              time="2026-12-11T09:05:00-03:00"
              feedback={<FeedbackThumbs />}
            />
          }
        >
          <p>Hashtags para o post de amanhã:</p>
          <p>{hashtags}</p>
        </AgentMessage>
        <FeedbackPanel className="mx-2" />
      </div>
    </ResponseFeedback>
  )
}
