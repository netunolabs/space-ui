import { useRef, useState } from "react"

import {
  type ChoiceAnswers,
  ChoiceQuestion,
  type ChoiceQuestionItem,
  OTHER_CHOICE,
} from "@/components/ui/ai-chat/choice-question"
import { RequestResolution } from "@/components/ui/ai-chat/request-frame"
import { QuestionRecord } from "@/components/ui/ai-chat/request-record"

const networks: ChoiceQuestionItem = {
  id: "networks",
  prompt: "Which networks will the Holiday Kit appear on?",
  kind: "multiple",
  options: [
    {
      value: "instagram",
      label: "Instagram",
      description: "Feed, Reels and Stories",
    },
    { value: "tiktok", label: "TikTok", description: "Short videos" },
    {
      value: "facebook",
      label: "Facebook",
      description: "Feed and shopping groups",
    },
    {
      value: "pinterest",
      label: "Pinterest",
      description: "Gift pins",
    },
  ],
  other: { label: "Other network…", inputLabel: "Which network?" },
}

function labelsOf(answers: ChoiceAnswers) {
  const answer = answers[networks.id]
  return (answer?.choices ?? []).map((value) =>
    value === OTHER_CHOICE
      ? (answer?.other ?? "")
      : (networks.options?.find((option) => option.value === value)?.label ??
        value),
  )
}

export default function QuestionFormMultipleChoice() {
  const [chosen, setChosen] = useState<string[]>()
  const handoff = useRef(false)

  const submit = (answers: ChoiceAnswers) => {
    handoff.current = true
    setChosen(labelsOf(answers))
  }

  if (chosen)
    return (
      <RequestResolution focusFrom={handoff} className="w-full max-w-xl">
        <QuestionRecord
          status="answered"
          question={networks.prompt}
          answers={[{ question: networks.prompt, answer: chosen }]}
        />
      </RequestResolution>
    )

  return (
    <ChoiceQuestion
      questions={[networks]}
      onSubmit={submit}
      onCancel={() => submit({})}
      className="w-full max-w-xl"
    />
  )
}
