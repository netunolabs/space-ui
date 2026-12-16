import {
  IconConfetti,
  IconMessageCircle,
  IconTrendingUp,
} from "@tabler/icons-react"
import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import {
  type ContentIdea,
  ContentIdeas,
} from "@/components/ui/ai-chat/content-ideas"
import { Button } from "@/components/ui/button"

const carnival: ContentIdea[] = [
  {
    id: "long-wear-makeup",
    title: "Makeup that lasts through the street party",
    reason:
      "Heat, sweat and glitter: the most common question in direct messages in February.",
    evidence: [
      { icon: IconMessageCircle, label: "54 questions in direct messages" },
    ],
    fit: "high",
  },
  {
    id: "remove-glitter",
    title: "How to remove glitter without irritating the skin",
    reason:
      "Lumi's two-phase makeup remover does the job, and almost nobody knows.",
    fit: "high",
  },
]

const afterCarnival: ContentIdea[] = [
  {
    id: "ash-wednesday",
    title: "Skin recovery on Ash Wednesday",
    reason: "After four days of sun, searches for calming masks take off.",
    evidence: [{ icon: IconTrendingUp, label: "“post-Carnival skin” +180%" }],
    fit: "medium",
  },
  {
    id: "costume",
    title: "Costume contest for followers",
    reason: "Gets a lot of comments, but has little to do with the products.",
    evidence: [{ icon: IconConfetti, label: "12 brands did it in 2026" }],
    fit: "low",
  },
]

export default function SuggestedTopicsMoreTopics() {
  const [askedForMore, setAskedForMore] = useState(false)

  return (
    <div className="flex w-full max-w-2xl flex-col items-start gap-4">
      <AgentMessage agentName="Planning" className="w-full">
        <p>Two ideas for Carnival week:</p>
        <ContentIdeas ideas={carnival} />
      </AgentMessage>
      {askedForMore && (
        <AgentMessage agentName="Planning" className="w-full">
          <p>Two more, for after the party:</p>
          <ContentIdeas ideas={afterCarnival} start={carnival.length + 1} />
        </AgentMessage>
      )}
      <Button
        size="compact"
        variant="outline"
        disabled={askedForMore}
        focusableWhenDisabled
        onClick={() => setAskedForMore(true)}
      >
        I want more ideas
      </Button>
    </div>
  )
}
