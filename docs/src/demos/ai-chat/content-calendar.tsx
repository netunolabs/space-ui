import { useState } from "react"

import {
  type CalendarPost,
  ContentCalendar,
} from "@/components/ui/ai-chat/content-calendar"

const agent = { name: "Community manager", hue: "uranus" as const }

const week: CalendarPost[] = [
  {
    id: "reels",
    date: "2026-12-14",
    time: "18:00",
    platform: "instagram",
    title: "Night ritual Reel",
    agent,
  },
  {
    id: "poll",
    date: "2026-12-15",
    time: "12:30",
    platform: "instagram",
    title: "Gift poll Stories",
    agent,
  },
  {
    id: "live",
    date: "2026-12-15",
    time: "20:00",
    platform: "instagram",
    title: "Live with the dermatologist",
    status: "existing",
  },
  {
    id: "tutorial",
    date: "2026-12-16",
    time: "19:00",
    platform: "tiktok",
    title: "Serum tutorial",
    agent,
  },
  {
    id: "carousel",
    date: "2026-12-17",
    time: "18:00",
    platform: "instagram",
    title: "Holiday Kit carousel",
    image: {
      src: "/scenery/kanab-canyon.jpg",
      alt: "Canyon with stone towers in the mist and a stream between the rocks",
    },
    caption:
      "Three photos of the kit and the caption “A gift that cares for the people you love”. Best time of the week for the account.",
    agent,
  },
  {
    id: "unboxing",
    date: "2026-12-18",
    time: "12:30",
    platform: "tiktok",
    title: "Kit unboxing",
    agent,
  },
  {
    id: "shipping",
    date: "2026-12-19",
    time: "10:00",
    platform: "instagram",
    title: "Last day of free shipping",
    agent,
  },
  {
    id: "behind-the-scenes",
    date: "2026-12-20",
    time: "11:00",
    platform: "linkedin",
    title: "Year-end behind the scenes",
    status: "existing",
  },
]

export default function ContentCalendarDemo() {
  const [posts, setPosts] = useState(week)

  return (
    <ContentCalendar
      className="w-full max-w-3xl"
      posts={posts}
      weekStart="2026-12-14"
      onMove={(post, to) =>
        setPosts((list) =>
          list.map((item) => (item.id === post.id ? { ...item, ...to } : item)),
        )
      }
      onRemove={(post) =>
        setPosts((list) => list.filter((item) => item.id !== post.id))
      }
      onApproveAll={() =>
        setPosts((list) =>
          list.map((item) =>
            item.status === "existing" ? item : { ...item, status: "approved" },
          ),
        )
      }
    />
  )
}
