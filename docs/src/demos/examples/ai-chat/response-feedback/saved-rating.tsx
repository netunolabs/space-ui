import { useState } from "react"

import { ChatProse } from "@/components/ui/ai-chat/chat-prose"
import {
  FeedbackPanel,
  type FeedbackRating,
  FeedbackThumbs,
  ResponseFeedback,
} from "@/components/ui/ai-chat/response-feedback"

const savedLabel: Record<FeedbackRating, string> = {
  up: "útil",
  down: "não útil",
}

export default function ResponseFeedbackSavedRating() {
  const [rating, setRating] = useState<FeedbackRating | null>("up")

  return (
    <div className="w-full max-w-md rounded-xl border border-border p-4">
      <ResponseFeedback value={rating} onValueChange={setRating}>
        <ChatProse>
          <p>
            Resumo da semana: o alcance subiu 12% e os Reels responderam por 7
            dos 10 posts mais salvos.
          </p>
        </ChatProse>
        <div className="mt-3 flex items-center gap-1">
          <FeedbackThumbs />
          <span className="ml-2 text-xs text-muted-foreground">
            No histórico: {rating ? savedLabel[rating] : "sem avaliação"}
          </span>
        </div>
        <FeedbackPanel />
      </ResponseFeedback>
    </div>
  )
}
