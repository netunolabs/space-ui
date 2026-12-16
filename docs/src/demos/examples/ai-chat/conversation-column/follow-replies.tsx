import { IconChartLine } from "@tabler/icons-react"
import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { ConversationColumn } from "@/components/ui/ai-chat/conversation-column"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { WorkRow } from "@/components/ui/ai-chat/work-row"
import { Button } from "@/components/ui/button"

const findings = [
  "Instagram: reach went up 18% this week, driven by the behind-the-scenes Reels.",
  "Stories with a poll got twice as many replies as Stories with a link.",
  "TikTok: the Holiday Kit video passed 40K views, and 60% came from For You.",
  "Comments asking for the price dropped after the link went in the bio.",
  "The best time changed: 19:00 passed 12:00 in saves and shares.",
  "Summary: more behind-the-scenes Reels and one poll a day until the holidays.",
]

export default function ConversationColumnFollowReplies() {
  const [count, setCount] = useState(3)
  const [pinned, setPinned] = useState(true)
  const working = count < findings.length

  return (
    <div className="grid w-full max-w-xl gap-2">
      <div className="flex items-center justify-between gap-3">
        <Button
          size="compact"
          variant="outline"
          disabled={!working}
          onClick={() => setCount((shown) => shown + 1)}
        >
          Bring in the next part
        </Button>
        <span className="text-xs text-muted-foreground">
          {pinned ? "Following the end" : "Detached: you scrolled up"}
        </span>
      </div>
      <div className="flex h-56 flex-col overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
        <ConversationColumn
          label="Conversation with Reports"
          working={working}
          onPinnedChange={setPinned}
        >
          <UserMessage text="How was the week on social?" />
          <WorkRow
            icon={IconChartLine}
            verb="Read"
            object="the Instagram and TikTok metrics"
          />
          {findings.slice(0, count).map((finding) => (
            <AgentMessage key={finding} agentName="Reports">
              <p>{finding}</p>
            </AgentMessage>
          ))}
        </ConversationColumn>
      </div>
    </div>
  )
}
