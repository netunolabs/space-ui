import { useEffect, useRef, useState } from "react"

import {
  formatCurrency,
  formatDay,
  parseAmount,
} from "@/components/ui/ai-chat/chat-format"
import {
  type ChoiceAnswers,
  ChoiceQuestion,
  type ChoiceQuestionItem,
} from "@/components/ui/ai-chat/choice-question"
import { RequestResolution } from "@/components/ui/ai-chat/request-frame"
import {
  type QuestionAnswer,
  QuestionRecord,
} from "@/components/ui/ai-chat/request-record"

const goals = [
  {
    value: "sales",
    label: "Website sales",
    description: "Optimizes for purchases in Lumi's online store",
  },
  {
    value: "whatsapp",
    label: "WhatsApp messages",
    description: "Gets people talking to the store before they buy",
  },
  {
    value: "reach",
    label: "Reach",
    description:
      "Shows the Holiday Kit to as many people as possible in the region",
  },
]

const questions: ChoiceQuestionItem[] = [
  {
    id: "goal",
    title: "Goal",
    prompt: "What's the goal of the holiday campaign?",
    options: goals,
    other: { inputLabel: "Other goal" },
  },
  {
    id: "budget",
    title: "Budget",
    prompt: "What's the daily budget?",
    kind: "fields",
    fields: [
      {
        id: "daily",
        label: "Daily budget",
        type: "money",
        description: "Paid media splits it across the 3 ad sets.",
        validate: (value) =>
          parseAmount(value) < 6
            ? "Meta Ads requires at least $6.00 a day"
            : undefined,
      },
    ],
  },
  {
    id: "deadline",
    title: "Deadline",
    prompt: "How long will the campaign run?",
    kind: "fields",
    fields: [
      {
        id: "end",
        label: "Data final",
        type: "date",
        description: "The suggestion is Christmas Eve.",
        min: "2026-12-11",
      },
    ],
  },
]

function summarize(answers: ChoiceAnswers): QuestionAnswer[] {
  const goal = answers.goal
  const budget = answers.budget?.fields?.daily
  const end = answers.deadline?.fields?.end
  return [
    {
      question: questions[0].prompt,
      answer:
        goals.find((item) => item.value === goal?.choices?.[0])?.label ??
        goal?.other,
    },
    {
      question: questions[1].prompt,
      answer: budget && formatCurrency(parseAmount(budget)),
    },
    { question: questions[2].prompt, answer: end && formatDay(end) },
  ]
}

export default function QuestionFormDemo() {
  const [sending, setSending] = useState(false)
  const [answers, setAnswers] = useState<QuestionAnswer[]>()
  const root = useRef<HTMLDivElement>(null)
  const handoff = useRef(false)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const finish = (value: ChoiceAnswers) => {
    window.clearTimeout(timer.current)
    // The question leaves the DOM: the record only takes the focus if it was there.
    handoff.current = root.current?.contains(document.activeElement) ?? false
    setAnswers(summarize(value))
  }

  const submit = (value: ChoiceAnswers) => {
    setSending(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => finish(value), 700)
  }

  return (
    <div ref={root} className="w-full max-w-xl">
      {answers ? (
        <RequestResolution focusFrom={handoff}>
          <QuestionRecord
            status="answered"
            summary="3 questions from the briefing"
            answers={answers}
            defaultOpen
          />
        </RequestResolution>
      ) : (
        <ChoiceQuestion
          questions={questions}
          summary="Holiday campaign briefing"
          defaultValue={{ deadline: { fields: { end: "2026-12-24" } } }}
          status={sending ? "sending" : "open"}
          onSubmit={submit}
          onCancel={() => finish({})}
        />
      )}
    </div>
  )
}
