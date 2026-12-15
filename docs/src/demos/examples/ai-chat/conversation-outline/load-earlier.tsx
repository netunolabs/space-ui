import { Fragment, useEffect, useRef, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { ConversationColumn } from "@/components/ui/ai-chat/conversation-column"
import {
  ConversationOutline,
  type OutlineItem,
} from "@/components/ui/ai-chat/conversation-outline"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { Button } from "@/components/ui/button"

const earlier = [
  {
    id: "calendario",
    request: "Monte o calendário de posts de dezembro",
    reply:
      "Montei 12 posts, três por semana, com o Kit Natal sempre nas sextas.",
  },
  {
    id: "tom",
    request: "Deixe o tom mais leve",
    reply: "Troquei as chamadas por perguntas e tirei os pontos de exclamação.",
  },
]

const recent = [
  {
    id: "legendas",
    request: "Crie 3 legendas para o post do Kit Natal",
    reply:
      "“Presente pronto, sem correria.”, “O Kit Natal chega em até 3 dias úteis.” e “Embalado para presente, direto na sua porta.”",
  },
  {
    id: "agendar",
    request: "Agende para sexta às 18h",
    reply: "Agendado para sexta, 11 de dezembro, às 18h, no Instagram da Lumi.",
  },
  {
    id: "prazo",
    request: "Responde quem perguntou do prazo de entrega",
    reply: "Deixei 7 respostas prontas para você aprovar.",
  },
]

const items: OutlineItem[] = [...earlier, ...recent].map((turn) => ({
  id: turn.id,
  request: turn.request,
  replyId: `${turn.id}-resposta`,
  reply: turn.reply,
}))

export default function ConversationOutlineLoadEarlier() {
  const messages = useRef(new Map<string, HTMLElement>())
  const [showEarlier, setShowEarlier] = useState(false)
  const [jumpTo, setJumpTo] = useState<string>()
  const turns = showEarlier ? [...earlier, ...recent] : recent

  useEffect(() => {
    const message = jumpTo ? messages.current.get(jumpTo) : undefined
    if (!message) return
    message.scrollIntoView({ block: "start" })
    message.focus({ preventScroll: true })
    setJumpTo(undefined)
  }, [jumpTo])

  const loadEarlier = (id: string) => {
    setShowEarlier(true)
    setJumpTo(id)
  }

  const keep = (id: string) => (element: HTMLElement | null) => {
    if (element) messages.current.set(id, element)
    else messages.current.delete(id)
  }

  return (
    <div className="relative flex h-72 w-full flex-col overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
      <ConversationColumn
        label="Conversa com Community manager"
        listClassName="pr-10"
      >
        {!showEarlier && (
          <Button
            size="compact"
            variant="ghost"
            className="self-center"
            onClick={() => loadEarlier(earlier[0].id)}
          >
            Ver as {earlier.length * 2} mensagens anteriores
          </Button>
        )}
        {turns.map((turn) => (
          <Fragment key={turn.id}>
            <UserMessage
              ref={keep(turn.id)}
              tabIndex={-1}
              text={turn.request}
              className="scroll-mt-4 outline-none"
            />
            <AgentMessage
              ref={keep(`${turn.id}-resposta`)}
              tabIndex={-1}
              agentName="Community manager"
              className="scroll-mt-4 outline-none"
            >
              <p>{turn.reply}</p>
            </AgentMessage>
          </Fragment>
        ))}
      </ConversationColumn>
      <ConversationOutline
        items={items}
        minWidth={480}
        getMessage={(id) => messages.current.get(id) ?? null}
        onMissing={loadEarlier}
      />
    </div>
  )
}
