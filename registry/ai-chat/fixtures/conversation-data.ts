import type { AgentHue } from "../agent-avatar"
import type { AgentStatus } from "../agent-header"
import { formatCompact, formatDateRange, formatNumber } from "../chat-format"
import type { MetricStat } from "../metrics-block"
import type { SidebarAgentStatus } from "../sidebar-agent-item"

type SceneAgent = {
  id: string
  name: string
  hue: AgentHue
  status: SidebarAgentStatus
  description: string
}

const AGENTS: SceneAgent[] = [
  {
    id: "community",
    name: "Community manager",
    hue: "uranus",
    status: "waiting",
    description:
      "I reply to comments and messages, write captions and build the post calendar for Lumi Cosmetics. Nothing goes out without your approval.",
  },
  {
    id: "media",
    name: "Paid media",
    hue: "tide",
    status: "working",
    description:
      "I follow the campaigns in Meta Ads and Google Ads and tell you where the budget goes furthest.",
  },
  {
    id: "budget",
    name: "Budget control",
    hue: "nebula",
    status: "waiting",
    description:
      "I look after each campaign's spending cap and ask for approval before I change it.",
  },
  {
    id: "idea",
    name: "Topic research",
    hue: "saturn",
    status: "unread",
    description:
      "I check searches and comments every day and bring ideas for the week.",
  },
  {
    id: "editor",
    name: "Copy editor",
    hue: "aurora",
    status: "idle",
    description:
      "I review captions, emails and ads: spelling, tone of voice and the brand rules.",
  },
  {
    id: "export",
    name: "Data export",
    hue: "mars",
    status: "failed",
    description:
      "I put the metrics from your accounts into spreadsheets and reports to download.",
  },
]

const headerStatus: Record<SidebarAgentStatus, AgentStatus> = {
  idle: "idle",
  unread: "idle",
  waiting: "waiting",
  working: "working",
  failed: "failed",
}

const composerCopy = ({ name }: SceneAgent) => ({
  label: `Message to ${name}`,
  placeholder: `Ask ${name} for something…`,
  agentName: name,
})

const NOW = "2026-12-10T14:40:00-03:00"

const EARLIER = {
  at: "2026-12-09T18:40:00-03:00",
  question: "How were the comments on yesterday's post?",
  answer:
    "Very positive: 41 compliments on the kit and 7 questions about delivery time. I left the replies ready for whenever you want.",
}

const REQUEST =
  "Write 3 captions for the Holiday Kit carousel. Use what people commented."

const REASONING =
  "She wants 3 options for the carousel. Of the 48 comments, 7 ask whether it arrives before the 24th and 5 whether it comes wrapped: the caption has to answer both. The brand guide avoids the word “cheap” and asks for 3 hashtags at most."

const QUERY_PARAMS = [
  { label: "Account", value: "@lumicosmetics" },
  {
    label: "Period",
    value: formatDateRange("2026-11-10", "2026-12-09", { now: NOW }),
  },
  { label: "Fields", value: "reach, saves and comments" },
]

const TOP_POSTS = [
  ["Summer routine carousel", "Carousel", 48_200, 1932],
  ["Gift in 3 steps Reel", "Reels", 41_300, 880],
  ["Behind the packaging carousel", "Carousel", 30_100, 1240],
  ["Serum photo", "Photo", 12_900, 214],
] as const

const QUERY_ROWS = TOP_POSTS.map(([post, format, reach, saves]) => ({
  id: post,
  post,
  format,
  reach: formatCompact(reach),
  saves: formatNumber(saves),
}))

const QUERY_COLUMNS = [
  { key: "post", label: "Post" },
  { key: "format", label: "Format" },
  { key: "reach", label: "Reach", align: "end" as const },
  { key: "saves", label: "Saves", align: "end" as const },
]

const WEB_QUERIES = [
  "holiday skincare gift kit 2026",
  "postal delivery times holidays 2026",
]

const WEB_PAGE = "https://news.example.com/economy/holiday-retail"

const CAROUSEL_STATS: MetricStat[] = [
  {
    label: "Reach",
    value: 48_200,
    previous: 40_850,
    kind: "compact",
    better: "up",
  },
  {
    label: "Saves",
    value: 1932,
    previous: 1410,
    kind: "number",
    better: "up",
  },
  {
    label: "Engagement",
    value: 4.8,
    previous: 4.1,
    kind: "percent",
    better: "up",
    change: "absolute",
  },
  {
    label: "Comments",
    value: 312,
    previous: 268,
    kind: "number",
    better: "up",
  },
]

const REPLY = {
  intro:
    "The comments ask for two things: whether it arrives before the holidays and whether it comes gift-wrapped. And the carousel was the format that did best last month:",
  post: "I built the carousel with the caption that answers both questions. The other two options:",
  options: [
    "Holidays without the lines: the Lumi Holiday Kit arrives in up to 3 business days, wrapped and with a card. #HolidayKit #HolidayGift",
    "If you love them, take care of them, and if you forgot, there's still time: Lumi Holiday Kit, gift-wrapped and at your door in 3 days. #HolidayKit",
  ],
  close:
    "Today at 18:00 is the account's best time. Can I publish the carousel with the first caption?",
}

const APPROVAL = {
  summary: "Publish to Instagram @lumicosmetics",
  title: "Publish the Holiday Kit carousel on Instagram @lumicosmetics now",
  audience: "Visible to 12.4K followers",
  action: "publish to Instagram",
  caption:
    "Ready-made gift, no rush: the Lumi Holiday Kit arrives in up to 3 business days, already wrapped. Get yours through the link in bio. #HolidayKit #HolidayGift",
}

export type { SceneAgent }
export {
  AGENTS,
  APPROVAL,
  CAROUSEL_STATS,
  composerCopy,
  EARLIER,
  headerStatus,
  NOW,
  QUERY_COLUMNS,
  QUERY_PARAMS,
  QUERY_ROWS,
  REASONING,
  REPLY,
  REQUEST,
  WEB_PAGE,
  WEB_QUERIES,
}
