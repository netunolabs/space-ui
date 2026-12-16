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
    activity: "writing this week's captions",
  },
  {
    id: "plan",
    name: "Planning",
    hue: "nebula",
    activity: "putting together the January calendar",
  },
]

const asked: AgentQuestion[] = [
  {
    id: "hashtag",
    agentId: "copy",
    text: "Which campaign hashtag should I use in the captions?",
  },
  {
    id: "public-holiday",
    agentId: "plan",
    text: "Can I leave January 1 without a post?",
  },
]

type Answered = { question: AgentQuestion; text: string }

function FreeAnswer({ onSend }: { onSend: (text: string) => void }) {
  const [text, setText] = useState("")
  return (
    <div className="mt-2 grid justify-items-end gap-2">
      <Textarea
        aria-label="Your answer"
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
        Answer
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
            Answer {helpers.find((a) => a.id === question.agentId)?.name}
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
