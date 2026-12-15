import { IconWifi, IconWifiOff } from "@tabler/icons-react"
import { useEffect, useRef, useState } from "react"

import {
  AgentHeader,
  type AgentProfile,
} from "@/components/ui/ai-chat/agent-header"
import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { formatCurrency } from "@/components/ui/ai-chat/chat-format"
import { Composer, type ComposerApi } from "@/components/ui/ai-chat/composer"
import {
  OfflineBanner,
  OutboxMessage,
} from "@/components/ui/ai-chat/offline-banner"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { Button } from "@/components/ui/button"

const agent: AgentProfile = {
  name: "Mídia paga",
  hue: "mare",
  description:
    "Cuido das campanhas da Lumi no Meta Ads: orçamento, públicos e criativos.",
}

type Message = { id: number; text: string }

// Simula a rede; no app, `online` vem dos eventos online e offline do navegador.
function useConnection() {
  const [online, setOnline] = useState(false)
  const [attempt, setAttempt] = useState<number>()
  const [retrying, setRetrying] = useState(false)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const retry = () => {
    setAttempt((current) => (current ?? 0) + 1)
    setRetrying(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setRetrying(false), 1500)
  }
  const toggle = () => {
    window.clearTimeout(timer.current)
    setRetrying(false)
    setAttempt(undefined)
    setOnline((current) => !current)
  }
  return { online, attempt, retrying, retry, toggle }
}

export default function OfflineBarDemo() {
  const connection = useConnection()
  const { online } = connection
  const [draft, setDraft] = useState("")
  const [sent, setSent] = useState<Message[]>([])
  const [queue, setQueue] = useState<Message[]>([
    { id: 1, text: `Sobe para ${formatCurrency(1000)} por dia até domingo` },
  ])
  const [delivered, setDelivered] = useState(0)
  const nextId = useRef(2)
  const composer = useRef<ComposerApi>(null)

  const toggle = () => {
    setDelivered(online ? 0 : queue.length)
    if (!online) {
      setSent((all) => [...all, ...queue])
      setQueue([])
    }
    connection.toggle()
  }
  const submit = (text: string) => {
    if (!text.trim()) return
    const message = { id: nextId.current++, text: text.trim() }
    if (online) setSent((all) => [...all, message])
    else setQueue((all) => [...all, message])
    setDraft("")
  }
  // Editar e Remover saem do DOM com o foco: ele vai para o composer, onde a conversa segue.
  const unqueue = (id: number) => {
    setQueue((all) => all.filter((message) => message.id !== id))
    composer.current?.focus()
  }

  return (
    <div className="grid w-full max-w-xl gap-2">
      <Button
        variant="raised"
        size="compact"
        className="justify-self-start"
        onClick={toggle}
      >
        {online ? (
          <IconWifiOff aria-hidden="true" />
        ) : (
          <IconWifi aria-hidden="true" />
        )}
        {online ? "Derrubar a internet" : "Voltar a internet"}
      </Button>
      <div className="overflow-hidden rounded-xl bg-background ring-1 ring-border">
        <AgentHeader agent={agent} status="working" />
        <OfflineBanner
          status={online ? "online" : "offline"}
          attempt={connection.attempt}
          retrying={connection.retrying}
          sentCount={delivered}
          onRetry={connection.retry}
        />
        <div className="grid gap-3.5 p-4">
          <AgentMessage agentName="Mídia paga">
            <p>
              Pausei os 2 conjuntos com custo por compra acima de{" "}
              {formatCurrency(45)}. O Kit Natal segue com {formatCurrency(800)}{" "}
              por dia.
            </p>
          </AgentMessage>
          {sent.map((message) => (
            <UserMessage key={message.id} text={message.text} />
          ))}
          {queue.map((message) => (
            <OutboxMessage
              key={message.id}
              status="queued"
              onEdit={() => {
                setDraft(message.text)
                unqueue(message.id)
              }}
              onRemove={() => unqueue(message.id)}
            >
              <UserMessage text={message.text} />
            </OutboxMessage>
          ))}
          <Composer
            apiRef={composer}
            label="Mensagem para a Mídia paga"
            placeholder="Peça algo à Mídia paga…"
            value={draft}
            onValueChange={setDraft}
            onSubmit={submit}
            end={
              <SendButton
                hasDraft={draft.trim() !== ""}
                onSend={() => submit(draft)}
              />
            }
          />
        </div>
      </div>
    </div>
  )
}
