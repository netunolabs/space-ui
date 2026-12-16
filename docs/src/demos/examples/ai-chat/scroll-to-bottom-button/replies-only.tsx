import { IconPhoto } from "@tabler/icons-react"
import { Fragment, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { ConversationColumn } from "@/components/ui/ai-chat/conversation-column"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { WorkRow } from "@/components/ui/ai-chat/work-row"
import { Button } from "@/components/ui/button"

const earlier = [
  "I made 4 covers for the Holiday Kit carousel: two with a light background and two with the package in close-up.",
  "Cover 2 has the best contrast for the headline text, even on small screens.",
  "I used the package palette: moss green, cream and the gold of the bow.",
  "If you want, I can make a short video version with the same palette.",
]

export default function ScrollToBottomRepliesOnly() {
  const [variations, setVariations] = useState(0)
  const [pinned, setPinned] = useState(true)
  const [unseenReplies, setUnseenReplies] = useState(0)

  const followPinned = (next: boolean) => {
    setPinned(next)
    if (next) setUnseenReplies(0)
  }

  const deliver = () => {
    setVariations((count) => count + 1)
    if (!pinned) setUnseenReplies((count) => count + 1)
  }

  return (
    <div className="grid w-full max-w-xl justify-items-start gap-2">
      <Button size="compact" variant="outline" onClick={deliver}>
        Add a variation
      </Button>
      <div className="flex h-48 w-full flex-col overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
        <ConversationColumn
          label="Conversation with Creative studio"
          newCount={unseenReplies}
          onPinnedChange={followPinned}
        >
          <UserMessage text="Create covers for the Holiday Kit carousel" />
          {earlier.map((text) => (
            <AgentMessage key={text} agentName="Creative studio">
              <p>{text}</p>
            </AgentMessage>
          ))}
          {Array.from({ length: variations }, (_, index) => index + 1).map(
            (turn) => (
              <Fragment key={turn}>
                <WorkRow
                  icon={IconPhoto}
                  verb="Generated"
                  object={`variation ${turn} of the cover`}
                />
                <AgentMessage agentName="Creative studio">
                  <p>
                    Here's variation {turn}, with the smaller logo in the
                    corner.
                  </p>
                </AgentMessage>
              </Fragment>
            ),
          )}
        </ConversationColumn>
      </div>
    </div>
  )
}
