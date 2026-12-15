import {
  ApprovalRecord,
  QuestionRecord,
} from "@/components/ui/ai-chat/request-record"

export default function RequestLogRowDemo() {
  return (
    <div className="grid w-full max-w-md gap-0.5">
      <ApprovalRecord status="approved" action="publicar no Instagram" />
      <QuestionRecord
        status="answered"
        question="Qual o objetivo da campanha?"
        answers={[
          {
            question: "Qual o objetivo da campanha de Natal?",
            answer: "Vendas no site",
          },
        ]}
      />
      <ApprovalRecord status="waiting" action="responder 4 comentários" />
    </div>
  )
}
