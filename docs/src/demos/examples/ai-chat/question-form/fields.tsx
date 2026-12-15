import { useRef, useState } from "react"

import { formatDay } from "@/components/ui/ai-chat/chat-format"
import {
  type ChoiceAnswers,
  ChoiceQuestion,
  type ChoiceQuestionItem,
} from "@/components/ui/ai-chat/choice-question"
import { RequestResolution } from "@/components/ui/ai-chat/request-frame"
import { QuestionRecord } from "@/components/ui/ai-chat/request-record"

const test: ChoiceQuestionItem = {
  id: "teste",
  prompt: "Como fica o teste A/B dos criativos de Natal?",
  kind: "fields",
  fields: [
    {
      id: "verba",
      label: "Verba por dia",
      type: "money",
      min: 20,
      description: "Dividida igual entre as versões.",
    },
    {
      id: "versoes",
      label: "Versões",
      type: "number",
      min: 2,
      max: 4,
      placeholder: "2",
    },
    {
      id: "fim",
      label: "Termina em",
      type: "date",
      min: "2026-12-11",
      max: "2026-12-23",
      required: false,
      description: "Sem data, para quando houver vencedor.",
    },
  ],
}

export default function QuestionFormFields() {
  const [result, setResult] = useState<Record<string, string>>()
  const handoff = useRef(false)

  const submit = (answers: ChoiceAnswers) => {
    handoff.current = true
    setResult(answers.teste?.fields ?? {})
  }

  if (result)
    return (
      <RequestResolution focusFrom={handoff} className="w-full max-w-xl">
        <QuestionRecord
          status="answered"
          summary="o teste A/B"
          defaultOpen
          answers={[
            {
              question: "Verba por dia",
              answer: result.verba && `R$ ${result.verba}`,
            },
            { question: "Versões", answer: result.versoes },
            {
              question: "Termina em",
              answer: result.fim && formatDay(result.fim),
            },
          ]}
        />
      </RequestResolution>
    )

  return (
    <ChoiceQuestion
      questions={[test]}
      onSubmit={submit}
      onCancel={() => submit({})}
      className="w-full max-w-2xl"
    />
  )
}
