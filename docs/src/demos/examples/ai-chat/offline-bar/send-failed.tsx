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
      text: "Responde a @carol.ramos com o cupom NATAL10",
      failed: true,
    },
  ])
  const composer = useRef<ComposerApi>(null)
  const lastId = useRef(1)

  // O "Tentar de novo" sai do DOM com o foco: ele vai para o composer.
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
          Sobraram 3 comentários no post do Kit Natal. Quer que eu responda com
          algum cupom?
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
        label="Mensagem para o Community manager"
        placeholder="Peça algo ao Community manager…"
        shortcut={null}
        onSubmit={send}
      />
    </div>
  )
}
