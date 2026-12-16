import { useState } from "react"

import {
  type CalendarMove,
  type CalendarPost,
  ContentCalendar,
} from "@/components/ui/ai-chat/content-calendar"

const planner = { name: "Planning", hue: "nebula" as const }

const thinWeek: CalendarPost[] = [
  {
    id: "cyber-monday",
    date: "2026-11-30",
    time: "09:00",
    platform: "instagram",
    title: "Stories Cyber Monday",
    status: "approved",
    agent: planner,
  },
  {
    id: "goals",
    date: "2026-12-01",
    time: "18:00",
    platform: "linkedin",
    title: "December goals",
    status: "existing",
  },
  {
    id: "review",
    date: "2026-12-03",
    time: "19:30",
    platform: "tiktok",
    title: "Sunscreen review",
    agent: planner,
  },
]

export default function ContentCalendarAddPosts() {
  const [posts, setPosts] = useState(thinWeek)

  const addDraft = (date: string) =>
    setPosts((list) => [
      ...list,
      {
        id: crypto.randomUUID(),
        date,
        time: "12:00",
        platform: "instagram",
        title: "Post to be defined",
        agent: planner,
      },
    ])

  const movePost = (moved: CalendarPost, to: CalendarMove) =>
    setPosts((list) =>
      list.map((post) => (post.id === moved.id ? { ...post, ...to } : post)),
    )

  return (
    <ContentCalendar
      className="w-full max-w-3xl"
      posts={posts}
      weekStart="2026-11-30"
      defaultView="week"
      onAddPost={addDraft}
      onMove={movePost}
    />
  )
}
