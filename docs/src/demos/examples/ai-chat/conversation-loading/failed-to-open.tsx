import { useRef, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { useRetryFocus } from "@/components/ui/ai-chat/chat-hooks"
import { Composer, type ComposerApi } from "@/components/ui/ai-chat/composer"
import {
  ComposerSkeleton,
  ConversationLoadError,
  ConversationSkeleton,
} from "@/components/ui/ai-chat/conversation-skeleton"
import { UserMessage } from "@/components/ui/ai-chat/user-message"

type Load = "failed" | "loading" | "ready"

export default function ConversationLoadingFailedToOpen() {
  const [load, setLoad] = useState<Load>("failed")
  const pane = useRef<HTMLElement>(null)
  const composer = useRef<ComposerApi>(null)
  const keepFocus = useRetryFocus(load, {
    container: pane,
    target: (next) =>
      next === "ready" ? composer.current?.editor() : pane.current,
    settled: (next) => next !== "loading",
  })

  const retry = () => {
    keepFocus()
    setLoad("loading")
    window.setTimeout(() => setLoad("ready"), 1800)
  }

  return (
    <section
      ref={pane}
      aria-label="Conversa Verba de dezembro"
      tabIndex={-1}
      className="grid w-full max-w-xl gap-4 rounded-xl bg-background p-4 ring-1 ring-border outline-none"
    >
      {load === "failed" && (
        <ConversationLoadError
          description="A conexão caiu no meio do caminho. Nada se perdeu."
          onRetry={retry}
        />
      )}
      {load === "loading" && <ConversationSkeleton />}
      {load === "ready" && (
        <>
          <UserMessage text="Quanto sobra da verba de dezembro?" />
          <AgentMessage agentName="Mídia paga">
            <p>
              Sobram R$ 3.180 dos R$ 12.000 do mês. No ritmo atual, a verba
              acaba no dia 27, quatro dias antes do fim do mês.
            </p>
          </AgentMessage>
        </>
      )}
      {load === "ready" ? (
        <Composer
          apiRef={composer}
          label="Mensagem para Mídia paga"
          placeholder="Peça algo à Mídia paga…"
        />
      ) : (
        <ComposerSkeleton />
      )}
    </section>
  )
}
