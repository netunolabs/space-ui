import { IconBrandGoogle, IconBrandInstagram } from "@tabler/icons-react"

import {
  AgentMessage,
  AgentMessageActions,
} from "@/components/ui/ai-chat/agent-message"
import {
  CitationList,
  CitationMarker,
  type CitationSource,
  Citations,
} from "@/components/ui/ai-chat/citations"

const sources: CitationSource[] = [
  {
    site: "trends.google.com",
    title: "Searches for skincare gift set",
    date: "2026-12-08",
    href: "https://trends.google.com/",
    icon: IconBrandGoogle,
    excerpt: (
      <>
        Search interest in <mark>skincare gift set</mark> in Brazil in the last
        7 days, up 340% from the previous week.
      </>
    ),
  },
  {
    kind: "social",
    site: "@beautyathome",
    origin: "Instagram · @beautyathome",
    title: "Holiday kit unboxing",
    metric: "1.2M views",
    date: "2026-12-05",
    href: "https://www.instagram.com/beautyathome/",
    icon: IconBrandInstagram,
    openLabel: "Open on Instagram",
    excerpt: (
      <>
        24 s Reel opening a skincare kit. <mark>Passed 1.2M views</mark> in 3
        days.
      </>
    ),
  },
  {
    kind: "internal",
    site: "Meta Ads",
    origin: "Meta Ads · Holiday 2026 campaign",
    title: "CTR of 2.4%, with an account average of 1.8%",
    summary: "Holiday 2026 campaign · CTR and clicks",
    date: "2026-12-03",
    excerpt: (
      <>
        Link CTR in the last 7 days: <mark>2.4%</mark>, with 1,284 clicks and
        53.5K impressions.
      </>
    ),
  },
]

const answer =
  "Searches for “skincare gift set” rose 340% in the last week [1]. A holiday kit unboxing Reel passed 1.2M views [2], and the CTR of your Holiday 2026 campaign is at 2.4%, above the account average [3]."

export default function SourceCitationsDemo() {
  return (
    <Citations sources={sources}>
      <AgentMessage
        agentName="Topic research"
        className="w-full max-w-xl"
        sources={<CitationList className="m-0" />}
        actions={
          <AgentMessageActions
            reveal="always"
            text={answer}
            time="2026-12-10T14:32:00-03:00"
          />
        }
      >
        <p>
          Searches for “skincare gift set” rose 340% in the last week
          <CitationMarker number={1} />. A holiday kit unboxing Reel passed 1.2M
          views
          <CitationMarker number={2} />, and the CTR of your Holiday 2026
          campaign is 2.4%, above the account average
          <CitationMarker number={3} />.
        </p>
      </AgentMessage>
    </Citations>
  )
}
