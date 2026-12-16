import {
  type QuestionAnswer,
  QuestionRecord,
} from "@/components/ui/ai-chat/request-record"

const briefing: QuestionAnswer[] = [
  {
    question: "Which product should the New Year campaign feature?",
    answer: "Vitamin C serum",
  },
  {
    question: "Which networks do the ads appear on?",
    answer: ["Instagram", "Facebook", "Audience Network"],
  },
  { question: "What is the total budget until Dec 31?", answer: "$9,000" },
  { question: "Is there any creative that can't be used?" },
]

export default function RequestLogRowBriefingAnswers() {
  return (
    <div className="grid w-full max-w-md gap-0.5">
      <QuestionRecord
        status="waiting"
        question="What tone should the captions have?"
      />
      <QuestionRecord
        status="answered"
        summary="the New Year briefing"
        answers={briefing}
        defaultOpen
      />
    </div>
  )
}
