import { formatPercent } from "@/components/ui/ai-chat/chat-format"
import { PeerAgentMessage } from "@/components/ui/ai-chat/peer-agent-message"

const reports = {
  label: "Reports",
  hue: "saturn",
  href: "#reports",
} as const

export default function GeneratedConversationMessageRoutine() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-1">
      <PeerAgentMessage
        kind="routine"
        lead="Monthly routine · day 1, 07:00"
        agent={reports}
        preview="November wrap-up: reach, followers and the best post."
        defaultOpen
      >
        <p>November wrap-up:</p>
        <ul>
          <li>Reach: 182K ({formatPercent(14, { signed: true })})</li>
          <li>Followers: 24,310 ({formatPercent(3.1, { signed: true })})</li>
          <li>Best post: carousel “5 summer skincare mistakes”</li>
        </ul>
      </PeerAgentMessage>
      <PeerAgentMessage
        kind="routine"
        lead="Daily routine · 23:00"
        agent={{ label: "Media backup", hue: "mars" }}
      />
    </div>
  )
}
