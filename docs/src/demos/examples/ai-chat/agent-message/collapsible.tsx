import { AgentMessage } from "@/components/ui/ai-chat/agent-message"

const weeks = [
  {
    title: "November 1 to 7",
    text: "Reach held steady, and the skincare routine Reels kept the average number of saves up. The post about the new serum had the best CTR of the month.",
  },
  {
    title: "November 8 to 14",
    text: "Comments asking for the Holiday Kit price tripled. I replied to 212 of them and passed 9 exchange questions on to support.",
  },
  {
    title: "November 15 to 21",
    text: "Black Friday week pushed spend up. Cost per purchase rose 12%, but the average order value made up for it.",
  },
  {
    title: "November 22 to 30",
    text: "With free shipping, cart remarketing sold more than broad reach for the first time. It's worth keeping the budget there in December.",
  },
]

const plans = [
  "Keep 60% of the budget on cart remarketing until the 24th.",
  "Record three gift Reels with the Holiday Kit, one a week.",
  "Reply to price comments within an hour, with the store link.",
  "Pause broad reach between the holidays and New Year's Eve.",
]

export default function AgentMessageCollapsible() {
  return (
    <AgentMessage
      agentName="Community manager"
      collapsible
      className="w-full max-w-xl"
    >
      <p>I closed the November report. The summary of each week:</p>
      {weeks.map((week) => (
        <p key={week.title}>
          <strong>{week.title}.</strong> {week.text}
        </p>
      ))}
      <p>
        In total, there were 48 posts, 1.2K comments answered and $8,420 in ads.
        For December, I propose:
      </p>
      <ul>
        {plans.map((plan) => (
          <li key={plan}>{plan}</li>
        ))}
      </ul>
    </AgentMessage>
  )
}
