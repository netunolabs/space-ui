import { IconCalendarEvent, IconHash, IconSearch } from "@tabler/icons-react"
import { useState } from "react"

import {
  type ContentIdea,
  ContentIdeas,
} from "@/components/ui/ai-chat/content-ideas"

const januaryIdeas: ContentIdea[] = [
  {
    id: "after-beach",
    title: "Skin care after the beach",
    reason:
      "Many customers spend January on the coast, and Lumi's after-sun gel has plenty of stock.",
    evidence: [
      { icon: IconSearch, label: "“peeling skin” +65%" },
      { icon: IconCalendarEvent, label: "vacation until Jan 31" },
    ],
    fit: "high",
  },
  {
    id: "goals",
    title: "Self-care goals for 2027",
    reason:
      "Goal lists dominate the first week of the year, and a routine checklist tends to get saved.",
    evidence: [{ icon: IconHash, label: "#goals2027 trending" }],
    fit: "medium",
  },
  {
    id: "teachers",
    title: "Small gift for teachers",
    reason:
      "Moms look for small gifts at back-to-school time, but Lumi's audience buys little on that date.",
    fit: "low",
  },
]

export default function SuggestedTopicsUncontrolled() {
  const [saved, setSaved] = useState<string[]>([])

  const keep = (idea: ContentIdea, on: boolean) =>
    setSaved((titles) =>
      on ? [...titles, idea.title] : titles.filter((t) => t !== idea.title),
    )

  return (
    <div className="flex w-full max-w-2xl flex-col gap-2">
      <ContentIdeas ideas={januaryIdeas} onSavedChange={keep} />
      <p className="border-t px-2 pt-2 text-xs text-muted-foreground">
        {saved.length > 0
          ? `In your idea list: ${saved.join(", ")}`
          : "No ideas saved yet"}
      </p>
    </div>
  )
}
