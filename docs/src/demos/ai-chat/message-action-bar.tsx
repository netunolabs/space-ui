import { IconRefresh } from "@tabler/icons-react"
import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { CopyAction } from "@/components/ui/ai-chat/icon-action"
import {
  MessageAction,
  MessageActions,
  MessageMoreMenu,
} from "@/components/ui/ai-chat/message-actions"
import {
  type FeedbackRating,
  FeedbackThumbs,
  ResponseFeedback,
} from "@/components/ui/ai-chat/response-feedback"

const repliedAt = "2026-12-10T14:32:00-03:00"

const reviews = [
  "I reviewed the three captions. I replaced “ready to gift” with “gift-wrapped” in the first one, which sounds more natural.",
  "I reviewed them again. In the second, “arrives in up to 2 business days” became “arrives in 2 days”, and all three are under 120 characters.",
]

export default function MessageActionBarDemo() {
  const [review, setReview] = useState(0)
  const [rating, setRating] = useState<FeedbackRating | null>(null)
  const text = reviews[review]

  return (
    <ResponseFeedback value={rating} onValueChange={setRating}>
      <AgentMessage
        agentName="Copy editor"
        className="w-full max-w-xl"
        actions={
          <MessageActions reveal="always" time={repliedAt}>
            <CopyAction size="xs" side="bottom" text={text} />
            <MessageAction
              label="Try again"
              icon={IconRefresh}
              onClick={() => {
                setReview((current) => (current + 1) % reviews.length)
                setRating(null)
              }}
            />
            <FeedbackThumbs />
            <MessageMoreMenu
              link="https://example.com/c/holiday-kit#m-42"
              plainText={text}
              time={repliedAt}
            />
          </MessageActions>
        }
      >
        <p>{text}</p>
      </AgentMessage>
    </ResponseFeedback>
  )
}
