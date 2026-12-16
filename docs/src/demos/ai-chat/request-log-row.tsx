import {
  ApprovalRecord,
  QuestionRecord,
} from "@/components/ui/ai-chat/request-record"

export default function RequestLogRowDemo() {
  return (
    <div className="grid w-full max-w-md gap-0.5">
      <ApprovalRecord status="approved" action="publish to Instagram" />
      <QuestionRecord
        status="answered"
        question="What is the campaign goal?"
        answers={[
          {
            question: "What's the goal of the holiday campaign?",
            answer: "Website sales",
          },
        ]}
      />
      <ApprovalRecord status="waiting" action="reply to 4 comments" />
    </div>
  )
}
