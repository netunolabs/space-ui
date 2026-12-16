import { useState } from "react"

import { QuestionRecord } from "@/components/ui/ai-chat/request-record"
import { Button } from "@/components/ui/button"

const answered = [
  {
    id: "audience",
    question: "Who is the campaign for?",
    full: "Who is the cart remarketing campaign for?",
    answer: "Carts abandoned in the last 7 days",
  },
  {
    id: "hours",
    question: "When do the ads run?",
    full: "Do the ads run all day or only at certain times?",
    answer: "From 18:00 to 23:00",
  },
  {
    id: "coupon",
    question: "Is there a coupon?",
    full: "Does the campaign offer a discount coupon?",
    answer: "BACK10, 10% off the first purchase",
  },
]

export default function RequestLogRowExpandAll() {
  const [open, setOpen] = useState<string[]>([])
  const allOpen = open.length === answered.length

  const toggle = (id: string, next: boolean) =>
    setOpen((ids) => (next ? [...ids, id] : ids.filter((item) => item !== id)))

  return (
    <div className="grid w-full max-w-md justify-items-start gap-2">
      <Button
        size="compact"
        variant="outline"
        onClick={() => setOpen(allOpen ? [] : answered.map((item) => item.id))}
      >
        {allOpen ? "Close the answers" : "Open all answers"}
      </Button>
      <div className="grid w-full gap-0.5">
        {answered.map((item) => (
          <QuestionRecord
            key={item.id}
            status="answered"
            question={item.question}
            answers={[{ question: item.full, answer: item.answer }]}
            open={open.includes(item.id)}
            onOpenChange={(next) => toggle(item.id, next)}
          />
        ))}
      </div>
    </div>
  )
}
