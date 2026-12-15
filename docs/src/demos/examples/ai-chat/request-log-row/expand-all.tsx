import { useState } from "react"

import { QuestionRecord } from "@/components/ui/ai-chat/request-record"
import { Button } from "@/components/ui/button"

const answered = [
  {
    id: "publico",
    question: "Para quem é a campanha?",
    full: "Para quem é a campanha de remarketing do carrinho?",
    answer: "Carrinhos abandonados em 7 dias",
  },
  {
    id: "horario",
    question: "Quando os anúncios rodam?",
    full: "Os anúncios rodam o dia inteiro ou só em alguns horários?",
    answer: "Das 18h às 23h",
  },
  {
    id: "cupom",
    question: "Tem cupom?",
    full: "A campanha oferece algum cupom de desconto?",
    answer: "VOLTA10, 10% na primeira compra",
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
        {allOpen ? "Fechar as respostas" : "Abrir todas as respostas"}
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
