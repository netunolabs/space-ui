import { IconRefresh } from "@tabler/icons-react"
import { useEffect, useRef, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import {
  formatCurrency,
  formatNumber,
} from "@/components/ui/ai-chat/chat-format"
import {
  ConversationCatchUp,
  ConversationSkeleton,
  OlderMessages,
  type OlderMessagesState,
} from "@/components/ui/ai-chat/conversation-skeleton"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { Button } from "@/components/ui/button"

type Phase = "opening" | "catching-up" | "ready"

// Simula a rede lenta: a conversa chega em 1,8 s e as mensagens mais novas, em 5 s.
function useSlowConversation() {
  const [phase, setPhase] = useState<Phase>("opening")
  const [older, setOlder] = useState<OlderMessagesState>("idle")
  const [visit, setVisit] = useState(0)
  useEffect(() => {
    const timers = [
      window.setTimeout(() => setPhase("catching-up"), 1800),
      window.setTimeout(() => setPhase("ready"), 5000),
    ]
    return () => timers.forEach(window.clearTimeout)
  }, [visit])
  useEffect(() => {
    if (older !== "loading") return
    const timer = window.setTimeout(() => setOlder("start"), 1200)
    return () => window.clearTimeout(timer)
  }, [older])
  const reopen = () => {
    setPhase("opening")
    setOlder("idle")
    setVisit((current) => current + 1)
  }
  return { phase, older, loadOlder: () => setOlder("loading"), reopen }
}

export default function ConversationLoadingDemo() {
  const { phase, older, loadOlder, reopen } = useSlowConversation()
  const firstMessage = useRef<HTMLElement>(null)

  useEffect(() => {
    if (older === "start") firstMessage.current?.focus()
  }, [older])

  return (
    <div className="grid w-full max-w-xl gap-2">
      <div className="flex items-center justify-between gap-3 px-1">
        <p className="truncate text-sm font-medium">Pesquisa de pauta</p>
        <Button variant="raised" size="compact" onClick={reopen}>
          <IconRefresh aria-hidden="true" />
          Abrir de novo
        </Button>
      </div>
      <div className="min-h-100 rounded-xl bg-background p-4 ring-1 ring-border">
        {phase === "opening" ? (
          <ConversationSkeleton />
        ) : (
          <div className="grid gap-5">
            <OlderMessages
              state={older}
              onLoad={loadOlder}
              startedAt="2026-12-08"
            />
            {older === "start" && (
              <UserMessage
                ref={firstMessage}
                tabIndex={-1}
                text="Quero pautas de Natal que façam as pessoas salvarem o post."
              />
            )}
            <UserMessage text="Quais pautas de Natal rendem mais salvamentos?" />
            <AgentMessage agentName="Community manager">
              <p>
                As pautas de presente rendem {formatNumber(2.4)} vezes mais
                salvamentos que as de bastidores. No Natal passado, o post “3
                kits até {formatCurrency(150, { cents: false })}” teve{" "}
                {formatNumber(1212)} salvamentos.
              </p>
            </AgentMessage>
            {phase === "catching-up" && (
              <ConversationCatchUp className="mt-0" />
            )}
            {phase === "ready" && (
              <>
                <UserMessage text="Me traz 5 pautas para a semana do Natal" />
                <AgentMessage agentName="Community manager">
                  <p>
                    Separei 5 pautas, da mais salva para a menos. A primeira é
                    um guia de presentes por faixa de preço.
                  </p>
                </AgentMessage>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
