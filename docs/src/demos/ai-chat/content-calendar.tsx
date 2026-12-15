import { useState } from "react"

import {
  type CalendarPost,
  ContentCalendar,
} from "@/components/ui/ai-chat/content-calendar"

const agent = { name: "Community manager", hue: "netuno" as const }

const week: CalendarPost[] = [
  {
    id: "reels",
    date: "2026-12-14",
    time: "18:00",
    platform: "instagram",
    title: "Reels Ritual da noite",
    agent,
  },
  {
    id: "enquete",
    date: "2026-12-15",
    time: "12:30",
    platform: "instagram",
    title: "Stories Enquete de presentes",
    agent,
  },
  {
    id: "live",
    date: "2026-12-15",
    time: "20:00",
    platform: "instagram",
    title: "Live com a dermatologista",
    status: "existing",
  },
  {
    id: "tutorial",
    date: "2026-12-16",
    time: "19:00",
    platform: "tiktok",
    title: "Tutorial do sérum",
    agent,
  },
  {
    id: "carrossel",
    date: "2026-12-17",
    time: "18:00",
    platform: "instagram",
    title: "Carrossel Kit Natal",
    image: {
      src: "/scenery/kanab-canyon.jpg",
      alt: "Cânion com torres de pedra na névoa e um riacho entre as rochas",
    },
    caption:
      "Três fotos do kit e a legenda “Presente que cuida de quem você ama”. Melhor horário da semana para a conta.",
    agent,
  },
  {
    id: "unboxing",
    date: "2026-12-18",
    time: "12:30",
    platform: "tiktok",
    title: "Unboxing do kit",
    agent,
  },
  {
    id: "frete",
    date: "2026-12-19",
    time: "10:00",
    platform: "instagram",
    title: "Último dia de frete grátis",
    agent,
  },
  {
    id: "bastidores",
    date: "2026-12-20",
    time: "11:00",
    platform: "linkedin",
    title: "Bastidores do fim de ano",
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
