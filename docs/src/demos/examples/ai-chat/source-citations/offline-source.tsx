import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import {
  CitationList,
  CitationMarker,
  type CitationSource,
  Citations,
} from "@/components/ui/ai-chat/citations"

const research: CitationSource[] = [
  {
    site: "market.example.com",
    title: "How Brazilians shopped for the 2025 holidays",
    date: "2026-01-14",
    href: "https://market.example.com/holidays-2025",
    offline: true,
    readAt: "2026-11-28",
    excerpt: (
      <>
        <mark>Half of holiday purchases started on a social network</mark>,
        almost always in a short video.
      </>
    ),
  },
  {
    site: "research.example.com",
    title: "What weighs in on an online purchase",
    date: "2026-10-02",
    href: "https://research.example.com/",
    excerpt: (
      <>
        For 64% of people, <mark>free shipping is the deciding factor</mark>{" "}
        when buying gifts.
      </>
    ),
  },
]

export default function SourceCitationsOfflineSource() {
  return (
    <Citations sources={research}>
      <AgentMessage
        agentName="Topic research"
        className="w-full max-w-xl"
        sources={<CitationList defaultOpen className="m-0" />}
      >
        <p>
          Half of last year's holiday purchases started on a social network
          <CitationMarker number={1} />, and free shipping is still what weighs
          most in the decision
          <CitationMarker number={2} />.
        </p>
      </AgentMessage>
    </Citations>
  )
}
