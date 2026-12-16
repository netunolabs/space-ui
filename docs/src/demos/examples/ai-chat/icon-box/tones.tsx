import {
  type Icon,
  IconAlertTriangle,
  IconCircleCheck,
  IconFileAnalytics,
  IconHandStop,
  IconMessageCircle,
  IconPlayerSkipForward,
} from "@tabler/icons-react"

import { IconBox, type IconBoxTone } from "@/components/ui/ai-chat/icon-box"

const log: { icon: Icon; tone: IconBoxTone; text: string }[] = [
  {
    icon: IconFileAnalytics,
    tone: "foreground",
    text: "November report for @lumicosmetics",
  },
  {
    icon: IconMessageCircle,
    tone: "default",
    text: "Read 24 new comments",
  },
  {
    icon: IconPlayerSkipForward,
    tone: "faint",
    text: "Skipped the behind-the-scenes Story, which already went out yesterday",
  },
  {
    icon: IconCircleCheck,
    tone: "success",
    text: "Published the Holiday Kit carousel",
  },
  {
    icon: IconHandStop,
    tone: "warning",
    text: "Needs your approval to spend $800",
  },
  {
    icon: IconAlertTriangle,
    tone: "danger",
    text: "Didn't publish the Reel: the video is longer than 90 s",
  },
]

export default function IconBoxTones() {
  return (
    <ul className="grid w-full max-w-md gap-2 text-sm text-muted-foreground">
      {log.map((entry) => (
        <li key={entry.text} className="flex items-center gap-2">
          <IconBox icon={entry.icon} tone={entry.tone} />
          {entry.text}
        </li>
      ))}
    </ul>
  )
}
