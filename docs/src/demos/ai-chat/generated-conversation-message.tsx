import { formatCurrency, formatDate } from "@/components/ui/ai-chat/chat-format"
import { PeerAgentMessage } from "@/components/ui/ai-chat/peer-agent-message"

const budgetAgent = {
  label: "Budget control",
  hue: "nebula",
  href: "#budget-control-agent",
} as const

const extra = formatCurrency(2000)
const spent = formatCurrency(9840)
const budget = formatCurrency(12_000)
const pace = formatCurrency(656)

export default function GeneratedConversationMessageDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-1">
      <PeerAgentMessage
        kind="sent"
        agent={budgetAgent}
        preview="How much more can we invest in the Holiday Kit until the 24th?"
      />
      <PeerAgentMessage
        kind="received"
        agent={budgetAgent}
        preview={`The December limit is at 82%. I can release another ${extra} if you approve. Spent so far: ${spent} of ${budget}, at a pace of ${pace} a day.`}
      >
        <p>
          The December limit is at 82%. I can release another {extra} if you
          approve.
        </p>
        <ul>
          <li>
            Spent so far: {spent} of {budget}
          </li>
          <li>Current pace: {pace} a day</li>
          <li>
            With no change, the budget runs out on {formatDate("2026-12-19")}
          </li>
        </ul>
        <p>
          The {extra} cover up to the 24th at the same pace. The approval is in
          the banner above the message field.
        </p>
      </PeerAgentMessage>
    </div>
  )
}
