import { useState } from "react"

import {
  type CalendarPost,
  ContentCalendar,
} from "@/components/ui/ai-chat/content-calendar"

const socialMedia = { name: "Social media", hue: "mare" as const }

const january: CalendarPost[] = [
  {
    id: "lancamento",
    date: "2027-01-05",
    time: "19:00",
    platform: "instagram",
    title: "Reels Lançamento do sérum",
    conflict: true,
    agent: socialMedia,
  },
  {
    id: "live-parceira",
    date: "2027-01-05",
    time: "19:00",
    platform: "instagram",
    title: "Live com a @bellacampos",
    status: "existing",
  },
  {
    id: "ingredientes",
    date: "2027-01-07",
    time: "12:00",
    platform: "instagram",
    title: "Carrossel Ingredientes",
    agent: socialMedia,
  },
  {
    id: "dueto",
    date: "2027-01-08",
    time: "18:30",
    platform: "tiktok",
    title: "Dueto com a dermatologista",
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
          message: `${clash.title} cai na mesma hora da live com a @bellacampos.`,
          resolveLabel: "Mover para 20:30",
          onResolve: () => update(clash.id, { time: "20:30", conflict: false }),
          onKeep: () => update(clash.id, { conflict: false }),
        }
      }
    />
  )
}
