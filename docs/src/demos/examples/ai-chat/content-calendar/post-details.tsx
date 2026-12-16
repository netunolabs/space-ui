import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import {
  type CalendarMove,
  type CalendarPost,
  ContentCalendar,
} from "@/components/ui/ai-chat/content-calendar"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { Button } from "@/components/ui/button"

const designer = { name: "Designer", hue: "aurora" as const }

const secondWeek: CalendarPost[] = [
  {
    id: "before-after",
    date: "2026-12-08",
    time: "18:00",
    platform: "instagram",
    title: "Before and after carousel",
    image: {
      src: "/scenery/pink-terraces.jpg",
      alt: "Pink stone terraces stepping down to a lake under a cloudy sky",
    },
    caption:
      "Four customer photos after 30 days of serum, with the caption “Your skin in December”.",
    agent: designer,
  },
  {
    id: "question",
    date: "2026-12-09",
    time: "12:00",
    platform: "facebook",
    title: "Question of the week",
    agent: designer,
  },
  {
    id: "making-of",
    date: "2026-12-11",
    time: "17:30",
    platform: "youtube",
    title: "Making of the campaign",
    caption: "Behind the scenes of the Holiday Kit photo shoot, in 3 minutes.",
    agent: designer,
  },
]

export default function ContentCalendarPostDetails() {
  const [posts, setPosts] = useState(secondWeek)
  const [openId, setOpenId] = useState<string | null>(null)
  const [request, setRequest] = useState("")

  const moveTo = (id: string, slot: CalendarMove) =>
    setPosts((week) =>
      week.map((entry) => (entry.id === id ? { ...entry, ...slot } : entry)),
    )

  return (
    <div className="flex w-full max-w-3xl flex-col items-start gap-3">
      <AgentMessage agentName="Designer" className="w-full">
        <p>
          Tuesday's carousel depends on the customer photos. It's worth opening
          before you approve the week.
        </p>
      </AgentMessage>
      <Button
        size="compact"
        variant="outline"
        onClick={() => setOpenId("before-after")}
      >
        Open the carousel
      </Button>
      <ContentCalendar
        className="w-full"
        posts={posts}
        weekStart="2026-12-07"
        openPostId={openId}
        onOpenPostChange={setOpenId}
        onMove={(post, slot) => moveTo(post.id, slot)}
        onPreview={(post) => setRequest(`Show the preview of ${post.title}`)}
        onReschedule={(post) => setRequest(`Change the time of ${post.title}`)}
        onRemove={(post) =>
          setPosts((list) => list.filter((item) => item.id !== post.id))
        }
      />
      {request && <UserMessage text={request} />}
    </div>
  )
}
