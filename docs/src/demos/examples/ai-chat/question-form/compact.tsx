import { useEffect, useRef, useState } from "react"

import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import {
  ChatCard,
  ChatCardBody,
  ChatCardHeader,
  ChatCardMeta,
  ChatCardTitle,
} from "@/components/ui/ai-chat/chat-card"
import { ChoiceQuestion } from "@/components/ui/ai-chat/choice-question"

const reserve = {
  id: "reserva",
  prompt: "Posso usar a reserva de dezembro (R$ 2.000) no remarketing?",
  options: [
    { value: "toda", label: "Sim, toda a reserva" },
    { value: "metade", label: "Só metade, R$ 1.000" },
    { value: "nao", label: "Não, guarde para janeiro" },
  ],
}

export default function QuestionFormCompact() {
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string>()
  const [answered, setAnswered] = useState(false)
  const tries = useRef(0)
  const timer = useRef<number>(undefined)
  const sent = useRef<HTMLParagraphElement>(null)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  useEffect(() => {
    if (answered) sent.current?.focus()
  }, [answered])

  const send = () => {
    tries.current += 1
    setSending(true)
    setError(undefined)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setSending(false)
      if (tries.current === 1)
        setError("Não deu para enviar ao Controle de verba. Tente de novo.")
      else setAnswered(true)
    }, 800)
  }

  return (
    <ChatCard variant="attention" className="w-full max-w-md">
      <ChatCardHeader leading={<AgentAvatar hue="saturno" size={16} />}>
        <ChatCardTitle>Controle de verba</ChatCardTitle>
        <ChatCardMeta>1 de 3 agentes</ChatCardMeta>
      </ChatCardHeader>
      <ChatCardBody className="pt-0">
        <p className="text-[13px] leading-[18px] text-foreground">
          {reserve.prompt}
        </p>
        {answered ? (
          <p
            ref={sent}
            tabIndex={-1}
            className="mt-2 text-[13px] leading-[18px] text-muted-foreground outline-none"
          >
            Resposta enviada. O Controle de verba continua o trabalho.
          </p>
        ) : (
          <ChoiceQuestion
            density="compact"
            questions={[reserve]}
            status={sending ? "sending" : "open"}
            error={error}
            onSubmit={send}
          />
        )}
      </ChatCardBody>
    </ChatCard>
  )
}
