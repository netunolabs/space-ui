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
  id: "test",
  prompt: "How should the A/B test of the holiday creatives run?",
  kind: "fields",
  fields: [
    {
      id: "budget",
      label: "Budget per day",
      type: "money",
      min: 20,
      description: "Split evenly between the versions.",
    },
    {
      id: "versions",
      label: "Versions",
      type: "number",
      min: 2,
      max: 4,
      placeholder: "2",
    },
    {
      id: "end",
      label: "Ends on",
      type: "date",
      min: "2026-12-11",
      max: "2026-12-23",
      required: false,
      description: "Leave it blank to end when there is a winner.",
    },
  ],
}

export default function QuestionFormFields() {
  const [result, setResult] = useState<Record<string, string>>()
  const handoff = useRef(false)

  const submit = (answers: ChoiceAnswers) => {
    handoff.current = true
    setResult(answers.test?.fields ?? {})
  }

  if (result)
    return (
      <RequestResolution focusFrom={handoff} className="w-full max-w-xl">
        <QuestionRecord
          status="answered"
          summary="the A/B test"
          defaultOpen
          answers={[
            {
              question: "Budget per day",
              answer: result.budget && `$${result.budget}`,
            },
            { question: "Versions", answer: result.versions },
            {
              question: "Ends on",
              answer: result.end && formatDay(result.end),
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
