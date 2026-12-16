import {
  IconBrandTiktok,
  IconMessageCircle,
  IconSearch,
  IconSun,
  IconTrendingUp,
  IconUsers,
} from "@tabler/icons-react"
import { useState } from "react"

import {
  type ContentIdea,
  ContentIdeas,
} from "@/components/ui/ai-chat/content-ideas"

const topics: ContentIdea[] = [
  {
    id: "last-minute",
    title: "Last-minute gifts",
    reason:
      "Searches for “last-minute gift” go up every week before the holidays, and Lumi delivers in 2 business days.",
    evidence: [
      { icon: IconTrendingUp, label: "searches +340% in 7 days", source: 1 },
      { icon: IconUsers, label: "12 competitors posted", source: 2 },
    ],
    fit: "high",
    saved: false,
    discarded: false,
  },
  {
    id: "secret-santa",
    title: "Secret Santa up to $100",
    reason:
      "The Holiday Kit Mini costs $89.90 and fits the most common secret Santa limit.",
    evidence: [
      { icon: IconSearch, label: "“secret santa under 100” +120%", source: 1 },
      { icon: IconMessageCircle, label: "38 questions in DMs", source: 2 },
    ],
    fit: "high",
    saved: true,
    discarded: false,
  },
  {
    id: "skincare-heat",
    title: "Skincare ritual for the heat",
    reason:
      "December at 34 °C in São Paulo: a light routine becomes a topic and the oil-free moisturizer shows up.",
    evidence: [
      { icon: IconSun, label: "heat wave until Sun 20", source: 1 },
      { icon: IconTrendingUp, label: "“summer skincare” +85%", source: 2 },
    ],
    fit: "medium",
    saved: false,
    discarded: false,
  },
  {
    id: "grwm-new-year",
    title: "New Year's Eve get ready with me",
    reason:
      "Videos of people getting ready for New Year's Eve are growing on TikTok, but the peak has passed.",
    evidence: [
      { icon: IconBrandTiktok, label: "4.1M views on the tag", source: 1 },
    ],
    fit: "medium",
    cooling: "Falling since yesterday: searches down 28%",
    saved: false,
    discarded: false,
  },
  {
    id: "packaging",
    title: "Sustainable gift packaging",
    fit: "low",
    saved: false,
    discarded: true,
  },
]

export default function SuggestedTopicsDemo() {
  const [ideas, setIdeas] = useState(topics)

  const update = (id: string, change: Partial<ContentIdea>) =>
    setIdeas((list) =>
      list.map((idea) => (idea.id === id ? { ...idea, ...change } : idea)),
    )

  return (
    <ContentIdeas
      className="w-full max-w-2xl"
      ideas={ideas}
      onCreatePost={(idea) => update(idea.id, { postRequested: true })}
      onSavedChange={(idea, saved) => update(idea.id, { saved })}
      onDiscardedChange={(idea, discarded) => update(idea.id, { discarded })}
    />
  )
}
