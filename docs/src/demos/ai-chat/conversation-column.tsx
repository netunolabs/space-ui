import { IconBrandInstagram, IconSearch } from "@tabler/icons-react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import {
  formatCurrency,
  formatPercent,
} from "@/components/ui/ai-chat/chat-format"
import { ChatTime } from "@/components/ui/ai-chat/chat-time"
import { ConversationColumn } from "@/components/ui/ai-chat/conversation-column"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { WorkRow } from "@/components/ui/ai-chat/work-row"
import { WorkingIndicator } from "@/components/ui/ai-chat/working-indicator"

const now = "2026-12-10T14:40:00-03:00"
const yesterday = "2026-12-09T18:40:00-03:00"

const topics = [
  {
    title: "Last-minute gift.",
    text: `Searches for “holiday gift” went up ${formatPercent(38)} this week.`,
  },
  {
    title: "Behind the scenes of the packaging.",
    text: "Behind-the-scenes posts had 2.1 times more saves in November.",
  },
  {
    title: "Summer routine.",
    text: "Sunscreen and moisturizer show up together in 1 of every 4 skincare searches.",
  },
  {
    title: `Secret Santa up to ${formatCurrency(100, { cents: false })}.`,
    text: "The smaller kit fits the most searched range.",
  },
  {
    title: "Delivery time questions.",
    text: "7 of yesterday's 48 comments asked if it arrives before the 24th.",
  },
]

export default function ConversationColumnDemo() {
  return (
    <div className="flex h-[440px] w-full max-w-xl flex-col overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
      <ConversationColumn label="Conversation with Topic research" working>
        <UserMessage text="Bring me ideas for the holiday week" />
        <WorkRow
          icon={IconSearch}
          verb="Read"
          object="120 searches about holiday gifts"
        />
        <AgentMessage agentName="Topic research">
          <p>I picked 5 ideas, from strongest to weakest:</p>
          <ol>
            {topics.map((topic) => (
              <li key={topic.title}>
                <b>{topic.title}</b> {topic.text}
              </li>
            ))}
          </ol>
        </AgentMessage>
        <ChatTime
          date={yesterday}
          format="relative"
          now={now}
          className="px-2"
        />
        <UserMessage text="Which of these would make a Reel for Friday?" />
        <WorkRow
          icon={IconBrandInstagram}
          verb="Viewed"
          object="18 Reels from similar brands"
        />
        <AgentMessage agentName="Topic research">
          <p>
            Behind the scenes of the packaging is the strongest for Reels:
            videos of similar brands putting kits together got twice the shares.
          </p>
        </AgentMessage>
        <WorkingIndicator />
      </ConversationColumn>
    </div>
  )
}
