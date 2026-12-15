import { useState } from "react"

import {
  type CalendarPost,
  ContentCalendar,
} from "@/components/ui/ai-chat/content-calendar"

const community = { name: "Community manager", hue: "saturno" as const }

const christmasWeek: CalendarPost[] = [
  {
    id: "contagem",
    date: "2026-12-21",
    time: "08:30",
    platform: "instagram",
    title: "Stories Faltam 3 dias",
    agent: community,
  },
  {
    id: "embrulho",
    date: "2026-12-22",
    time: "19:00",
    platform: "tiktok",
    title: "Embrulho em 30 segundos",
    agent: community,
  },
  {
    id: "equipe",
    date: "2026-12-23",
    time: "11:00",
    platform: "linkedin",
    title: "Recado da equipe",
    status: "existing",
  },
  {
    id: "feliz-natal",
    date: "2026-12-24",
    time: "20:00",
    platform: "instagram",
    title: "Feliz Natal da Lumi",
    agent: community,
  },
]

const scheduleAll = () =>
  new Promise<void>((resolve) => window.setTimeout(resolve, 1500))

export default function ContentCalendarSidePanel() {
  const [posts, setPosts] = useState(christmasWeek)
  const [requested, setRequested] = useState(false)

  const approveAll = async () => {
    setRequested(true)
    try {
      await scheduleAll()
      setPosts((list) =>
        list.map((post) =>
          post.status === "existing" ? post : { ...post, status: "approved" },
        ),
      )
    } catch {
      setRequested(false)
    }
  }

  return (
    <div className="w-80 max-w-full">
      <ContentCalendar
        posts={posts}
        weekStart="2026-12-21"
        approvalRequested={requested}
        onApproveAll={() => void approveAll()}
      />
    </div>
  )
}
