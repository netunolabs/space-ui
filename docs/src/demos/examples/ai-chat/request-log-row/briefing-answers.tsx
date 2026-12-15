import {
  type QuestionAnswer,
  QuestionRecord,
} from "@/components/ui/ai-chat/request-record"

const briefing: QuestionAnswer[] = [
  {
    question: "Qual produto a campanha de Ano-Novo deve destacar?",
    answer: "Sérum Vitamina C",
  },
  {
    question: "Em quais redes os anúncios aparecem?",
    answer: ["Instagram", "Facebook", "Audience Network"],
  },
  { question: "Qual o orçamento total até 31/12?", answer: "R$ 9.000" },
  { question: "Tem algum criativo que não pode ser usado?" },
]

export default function RequestLogRowBriefingAnswers() {
  return (
    <div className="grid w-full max-w-md gap-0.5">
      <QuestionRecord status="waiting" question="Qual o tom das legendas?" />
      <QuestionRecord
        status="answered"
        summary="o briefing de Ano-Novo"
        answers={briefing}
        defaultOpen
      />
    </div>
  )
}
