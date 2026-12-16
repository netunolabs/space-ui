import { useState } from "react"

import {
  UserMessage,
  UserMessageActions,
} from "@/components/ui/ai-chat/user-message"

const request =
  "You can publish the behind-the-scenes Reel today at 19:00, with the caption we approved."

export default function UserMessageLockedEdit() {
  const [quote, setQuote] = useState<string | null>(null)

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <UserMessage
        text={request}
        actions={
          <UserMessageActions
            reveal="always"
            text={request}
            time="2026-12-09T10:05:00-03:00"
            editDisabledReason="After this message the agent published the post"
            link="https://example.com/c/december-schedule#m-12"
            onQuote={() => setQuote(request)}
            plainText={request}
          />
        }
      />
      {quote && (
        <blockquote className="border-l-2 pl-3 text-sm text-muted-foreground">
          Replying to: {quote}
        </blockquote>
      )}
    </div>
  )
}
