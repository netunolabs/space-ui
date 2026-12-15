import { useEffect, useRef, useState } from "react"

import {
  type CalendarPost,
  ContentCalendar,
} from "@/components/ui/ai-chat/content-calendar"

const agent = { name: "Social media", hue: "saturno" as const }

type Draft = [
  id: string,
  date: string,
  time: string,
  platform: CalendarPost["platform"],
  title: string,
]

const drafts: Draft[] = [
  ["ceia", "2026-12-28", "19:00", "instagram", "A ceia"],
  ["deque", "2026-12-29", "18:30", "instagram", "O deque"],
  ["trilha", "2026-12-30", "08:00", "tiktok", "A trilha"],
  ["quartos", "2026-12-31", "12:00", "instagram", "3 quartos"],
  ["fogos", "2027-01-01", "11:00", "tiktok", "Os fogos"],
  ["cafe", "2027-01-02", "09:00", "facebook", "O café"],
]

const firstPosts: CalendarPost[] = drafts.map(
  ([id, date, time, platform, title]) => ({
    id,
    date,
    time,
    platform,
    title,
    agent,
    status: "proposed",
  }),
)

const APPROVE_MS = 220

/* A aprovação corre de post em post, para a pessoa ver a semana virar. */
export function WeekResult() {
  const [posts, setPosts] = useState(firstPosts)
  const timers = useRef<number[]>([])
  const clearTimers = () => {
    for (const timer of timers.current) window.clearTimeout(timer)
  }
  useEffect(() => clearTimers, [])

  const change = (id: string, patch: Partial<CalendarPost>) =>
    setPosts((all) =>
      all.map((post) => (post.id === id ? { ...post, ...patch } : post)),
    )
  const approveAll = () => {
    clearTimers()
    timers.current = posts.map(({ id }, index) =>
      window.setTimeout(
        () => change(id, { status: "approved" }),
        index * APPROVE_MS,
      ),
    )
  }
  return (
    <ContentCalendar
      posts={posts}
      weekStart="2026-12-28"
      headingLevel={3}
      onMove={(post, to) => change(post.id, to)}
      onRemove={({ id }) =>
        setPosts((all) => all.filter((post) => post.id !== id))
      }
      onApproveAll={approveAll}
      className="my-3"
    />
  )
}
