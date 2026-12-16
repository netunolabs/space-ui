import { useRef, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { Composer, type ComposerApi } from "@/components/ui/ai-chat/composer"
import { OutboxMessage } from "@/components/ui/ai-chat/offline-banner"
import { UserMessage } from "@/components/ui/ai-chat/user-message"

type Sent = { id: number; text: string; failed: boolean }

export default function OfflineBarSendFailed() {
  const [messages, setMessages] = useState<Sent[]>([
    {
      id: 1,
      text: "Reply to @carol.ramos with the HOLIDAY10 coupon",
      failed: true,
    },
  ])
  const composer = useRef<ComposerApi>(null)
  const lastId = useRef(1)

  // "Try again" leaves the DOM with the focus: it goes to the composer.
  const resend = (id: number) => {
    setMessages((all) =>
      all.map((message) =>
        message.id === id ? { ...message, failed: false } : message,
      ),
    )
    composer.current?.focus()
  }
  const send = (text: string) => {
    lastId.current += 1
    setMessages((all) => [...all, { id: lastId.current, text, failed: false }])
  }

  return (
    <div className="grid w-full max-w-xl gap-3.5 rounded-xl bg-background p-4 ring-1 ring-border">
      <AgentMessage agentName="Community manager">
        <p>
          There are 3 comments left on the Holiday Kit post. Want me to reply
          with a coupon?
        </p>
      </AgentMessage>
      {messages.map((message) =>
        message.failed ? (
          <OutboxMessage
            key={message.id}
            status="failed"
            onRetry={() => resend(message.id)}
          >
            <UserMessage text={message.text} />
          </OutboxMessage>
        ) : (
          <UserMessage key={message.id} text={message.text} />
        ),
      )}
      <Composer
        apiRef={composer}
        label="Message to the Community manager"
        placeholder="Ask the Community manager for something…"
        shortcut={null}
        onSubmit={send}
      />
    </div>
  )
}
