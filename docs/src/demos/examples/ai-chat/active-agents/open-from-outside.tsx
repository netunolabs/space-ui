import { useState } from "react"

import {
  type ActiveAgent,
  ActiveAgents,
  type AgentQuestion,
} from "@/components/ui/ai-chat/active-agents"
import { QuestionRecord } from "@/components/ui/ai-chat/request-record"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

const helpers: ActiveAgent[] = [
  {
    id: "copy",
    name: "Copywriter",
    hue: "aurora",
    activity: "escrevendo as legendas da semana",
  },
  {
    id: "plano",
    name: "Planejamento",
    hue: "nebulosa",
    activity: "montando o calendário de janeiro",
  },
]

const asked: AgentQuestion[] = [
  {
    id: "hashtag",
    agentId: "copy",
    text: "Qual hashtag de campanha uso nas legendas?",
  },
  {
    id: "feriado",
    agentId: "plano",
    text: "Posso deixar o dia 1º de janeiro sem post?",
  },
]

type Answered = { question: AgentQuestion; text: string }

function FreeAnswer({ onSend }: { onSend: (text: string) => void }) {
  const [text, setText] = useState("")
  return (
    <div className="mt-2 grid justify-items-end gap-2">
      <Textarea
        aria-label="Sua resposta"
        value={text}
        onValueChange={setText}
        autoResize
        className="min-h-14 resize-none bg-background text-[13px] md:text-[13px]"
      />
      <Button
        size="compact"
        disabled={!text.trim()}
        focusableWhenDisabled
        onClick={() => onSend(text.trim())}
      >
        Responder
      </Button>
    </div>
  )
}

export default function ActiveAgentsOpenFromOutside() {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState<string | null>(null)
  const [pending, setPending] = useState(asked)
  const [answered, setAnswered] = useState<Answered[]>([])

  const reply = (question: AgentQuestion) => {
    setCurrent(question.id)
    setOpen(true)
  }

  const send = (question: AgentQuestion, text: string) => {
    setPending((list) => list.filter((item) => item.id !== question.id))
    setAnswered((list) => [...list, { question, text }])
  }

  return (
    <div className="grid w-full max-w-xl gap-3">
      <div className="flex flex-wrap gap-1.5">
        {pending.map((question) => (
          <Button
            key={question.id}
            size="compact"
            variant="outline"
            onClick={() => reply(question)}
          >
            Responder {helpers.find((a) => a.id === question.agentId)?.name}
          </Button>
        ))}
      </div>
      <ActiveAgents
        agents={helpers}
        questions={pending}
        open={open}
        onOpenChange={setOpen}
        question={current}
        onQuestionChange={setCurrent}
        renderQuestion={(question) => (
          <FreeAnswer
            key={question.id}
            onSend={(text) => send(question, text)}
          />
        )}
      />
      {answered.map(({ question, text }) => (
        <QuestionRecord
          key={question.id}
          status="answered"
          answers={[{ question: question.text, answer: text }]}
        />
      ))}
    </div>
  )
}
