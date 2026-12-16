import {
  PlanChecklist,
  type PlanItem,
} from "@/components/ui/ai-chat/plan-checklist"

const report: PlanItem[] = [
  { id: "instagram", text: "Read the Instagram metrics", status: "done" },
  {
    id: "google",
    text: "Read the Google Ads metrics: access expired",
    status: "failed",
  },
  { id: "compare", text: "Compare with last week", status: "done" },
  { id: "summary", text: "Write the week's summary", status: "done" },
]

export default function PlanChecklistFinishedWithFailure() {
  return (
    <PlanChecklist
      className="w-full max-w-xl"
      status="done"
      duration={52}
      defaultOpen
      items={report}
      verb={{
        running: "Wrapping up the report",
        done: "Wrapped up the report",
      }}
      explanation="I went on without Google Ads: the summary only covers Instagram and Meta Ads."
    />
  )
}
