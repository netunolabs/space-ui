import { useState } from "react"

import {
  type CalendarPost,
  ContentCalendar,
} from "@/components/ui/ai-chat/content-calendar"

const socialMedia = { name: "Social media", hue: "tide" as const }

const january: CalendarPost[] = [
  {
    id: "launch",
    date: "2027-01-05",
    time: "19:00",
    platform: "instagram",
    title: "Serum launch Reel",
    conflict: true,
    agent: socialMedia,
  },
  {
    id: "partner-live",
    date: "2027-01-05",
    time: "19:00",
    platform: "instagram",
    title: "Live with @bellacampos",
    status: "existing",
  },
  {
    id: "ingredients",
    date: "2027-01-07",
    time: "12:00",
    platform: "instagram",
    title: "Ingredients carousel",
    agent: socialMedia,
  },
  {
    id: "duet",
    date: "2027-01-08",
    time: "18:30",
    platform: "tiktok",
    title: "Duet with the dermatologist",
    agent: socialMedia,
  },
]

export default function ContentCalendarConflict() {
  const [posts, setPosts] = useState(january)
  const clash = posts.find((post) => post.conflict)

  const update = (id: string, change: Partial<CalendarPost>) =>
    setPosts((list) =>
      list.map((post) => (post.id === id ? { ...post, ...change } : post)),
    )

  return (
    <ContentCalendar
      className="w-full max-w-3xl"
      posts={posts}
      weekStart="2027-01-04"
      onMove={(post, to) => update(post.id, { ...to, conflict: false })}
      conflict={
        clash && {
          message: `${clash.title} falls at the same time as the live with @bellacampos.`,
          resolveLabel: "Move to 20:30",
          onResolve: () => update(clash.id, { time: "20:30", conflict: false }),
          onKeep: () => update(clash.id, { conflict: false }),
        }
      }
    />
  )
}
