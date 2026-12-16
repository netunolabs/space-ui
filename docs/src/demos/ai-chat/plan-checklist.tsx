import {
  PlanChecklist,
  type PlanItem,
} from "@/components/ui/ai-chat/plan-checklist"

const plan: PlanItem[] = [
  { id: "metrics", text: "Read the week's metrics", status: "done" },
  { id: "best", text: "Pick the 3 best posts", status: "active" },
  { id: "summary", text: "Write the summary", status: "pending" },
  {
    id: "ideas",
    text: "Suggest ideas for next week",
    status: "pending",
  },
]

export default function PlanChecklistDemo() {
  return (
    <PlanChecklist
      className="w-full max-w-xl"
      status="running"
      items={plan}
      explanation="I pick by saves, not likes: that's what sold the Holiday Kit the most in November."
    />
  )
}
