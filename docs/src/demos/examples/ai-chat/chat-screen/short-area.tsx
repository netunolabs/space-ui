import { cn } from "cn"
import { useState } from "react"

import { AgentHeader } from "@/components/ui/ai-chat/agent-header"
import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { ChatScreen } from "@/components/ui/ai-chat/chat-screen"
import { CompactComposer } from "@/components/ui/ai-chat/compact-composer"
import { Composer } from "@/components/ui/ai-chat/composer"
import { ConversationColumn } from "@/components/ui/ai-chat/conversation-column"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { Button } from "@/components/ui/button"

const field = {
  label: "Mensagem para Revisor de textos",
  placeholder: "Cole um texto para revisar…",
}

export default function ChatScreenShortArea() {
  const [short, setShort] = useState(true)
  const [draft, setDraft] = useState("")
  const send = (
    <SendButton hasDraft={draft.trim() !== ""} onSend={() => setDraft("")} />
  )

  return (
    <div className="grid w-full max-w-xl justify-items-start gap-3">
      <Button size="compact" variant="outline" onClick={() => setShort(!short)}>
        {short ? "Esticar para 520px" : "Encolher para 380px"}
      </Button>
      <div
        className={cn(
          "w-full overflow-hidden rounded-xl ring-1 ring-border",
          short ? "h-[380px]" : "h-[520px]",
        )}
      >
        <ChatScreen
          pageShortcuts={false}
          header={
            <AgentHeader agent={{ name: "Revisor de textos", hue: "aurora" }} />
          }
          composer={({ compact }) =>
            compact ? (
              <CompactComposer
                {...field}
                value={draft}
                onValueChange={setDraft}
                end={send}
              />
            ) : (
              <Composer
                {...field}
                shortcut={null}
                value={draft}
                onValueChange={setDraft}
                onSubmit={() => setDraft("")}
                end={send}
              />
            )
          }
        >
          <ConversationColumn label="Conversa com Revisor de textos">
            <UserMessage text="Revisa a bio nova do Instagram?" />
            <AgentMessage agentName="Revisor de textos">
              <p>
                Tirei o “à partir” e encurtei para 148 caracteres, que cabem sem
                o “mais” no celular.
              </p>
            </AgentMessage>
          </ConversationColumn>
        </ChatScreen>
      </div>
    </div>
  )
}
