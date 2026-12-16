import { useState } from "react"

import {
  type CalendarPost,
  ContentCalendar,
} from "@/components/ui/ai-chat/content-calendar"

const community = { name: "Community manager", hue: "saturn" as const }

const christmasWeek: CalendarPost[] = [
  {
    id: "countdown",
    date: "2026-12-21",
    time: "08:30",
    platform: "instagram",
    title: "3 days left Stories",
    agent: community,
  },
  {
    id: "wrapping",
    date: "2026-12-22",
    time: "19:00",
    platform: "tiktok",
    title: "Gift wrapping in 30 seconds",
    agent: community,
  },
  {
    id: "team",
    date: "2026-12-23",
    time: "11:00",
    platform: "linkedin",
    title: "A note from the team",
    status: "existing",
  },
  {
    id: "happy-holidays",
    date: "2026-12-24",
    time: "20:00",
    platform: "instagram",
    title: "Happy holidays from Lumi",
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
