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
  "Revisei as três legendas. Troquei “pronto para presentear” por “embrulhado para presente” na primeira, que soa mais natural.",
  "Revisei de novo. Na segunda, “chega em até 2 dias úteis” virou “chega em 2 dias”, e as três ficaram abaixo de 120 caracteres.",
]

export default function MessageActionBarDemo() {
  const [review, setReview] = useState(0)
  const [rating, setRating] = useState<FeedbackRating | null>(null)
  const text = reviews[review]

  return (
    <ResponseFeedback value={rating} onValueChange={setRating}>
      <AgentMessage
        agentName="Revisor de textos"
        className="w-full max-w-xl"
        actions={
          <MessageActions reveal="always" time={repliedAt}>
            <CopyAction size="xs" side="bottom" text={text} />
            <MessageAction
              label="Tentar de novo"
              icon={IconRefresh}
              onClick={() => {
                setReview((current) => (current + 1) % reviews.length)
                setRating(null)
              }}
            />
            <FeedbackThumbs />
            <MessageMoreMenu
              link="https://example.com/c/kit-natal#m-42"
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
