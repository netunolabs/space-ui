import { useState } from "react"

import {
  UserMessage,
  UserMessageActions,
} from "@/components/ui/ai-chat/user-message"

const request =
  "Pode publicar o Reels de bastidores hoje às 19h, com a legenda que aprovamos."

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
            editDisabledReason="Depois desta mensagem o agente publicou o post"
            link="https://example.com/c/agenda-de-dezembro#m-12"
            onQuote={() => setQuote(request)}
            plainText={request}
          />
        }
      />
      {quote && (
        <blockquote className="border-l-2 pl-3 text-sm text-muted-foreground">
          Respondendo a: {quote}
        </blockquote>
      )}
    </div>
  )
}
