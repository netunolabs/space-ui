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
  id: "reserve",
  prompt: "Can I use the December reserve ($2,000) for remarketing?",
  options: [
    { value: "all", label: "Yes, the whole reserve" },
    { value: "half", label: "Only half, $1,000" },
    { value: "no", label: "No, save it for January" },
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
        setError("Couldn't send to Budget control. Try again.")
      else setAnswered(true)
    }, 800)
  }

  return (
    <ChatCard variant="attention" className="w-full max-w-md">
      <ChatCardHeader leading={<AgentAvatar hue="saturn" size={16} />}>
        <ChatCardTitle>Budget control</ChatCardTitle>
        <ChatCardMeta>1 of 3 agents</ChatCardMeta>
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
            Answer sent. Budget control continues the work.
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
