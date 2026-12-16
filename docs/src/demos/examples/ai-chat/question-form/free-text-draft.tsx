import { useEffect, useRef, useState } from "react"

import {
  type ChoiceAnswers,
  ChoiceQuestion,
  type ChoiceQuestionItem,
} from "@/components/ui/ai-chat/choice-question"
import { RequestResolution } from "@/components/ui/ai-chat/request-frame"
import { QuestionRecord } from "@/components/ui/ai-chat/request-record"

const voice: ChoiceQuestionItem = {
  id: "tone",
  prompt: "How does the brand talk to its customers?",
  kind: "text",
  textLabel: "Lumi's tone of voice",
  placeholder: "For example: friendly, no slang, always with the person's name",
}

const dictated = "Light and caring, like a friend who knows about skin."

export default function QuestionFormFreeTextDraft() {
  const [answers, setAnswers] = useState<ChoiceAnswers>({})
  const [saved, setSaved] = useState(false)
  const [status, setStatus] = useState<"open" | "sending" | "sent">("open")
  const moveFocus = useRef(false)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const change = (next: ChoiceAnswers) => {
    setAnswers(next)
    setSaved(false)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setSaved(true), 800)
  }

  const dictate = (id: string) => {
    const typed = answers[id]?.text?.trim()
    change({ [id]: { text: typed ? `${typed} ${dictated}` : dictated } })
  }

  const finish = () => {
    moveFocus.current = true
    setStatus("sent")
  }

  const send = () => {
    setStatus("sending")
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(finish, 700)
  }

  if (status === "sent")
    return (
      <RequestResolution focusFrom={moveFocus} className="w-full max-w-xl">
        <QuestionRecord
          status="answered"
          answers={[{ question: voice.prompt, answer: answers.tone?.text }]}
        />
      </RequestResolution>
    )

  return (
    <ChoiceQuestion
      questions={[voice]}
      label="Brand briefing"
      value={answers}
      onValueChange={change}
      draftSaved={saved}
      onDictate={dictate}
      status={status}
      onSubmit={send}
      onCancel={() => {
        setAnswers({})
        finish()
      }}
      className="w-full max-w-xl"
    />
  )
}
