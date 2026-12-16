import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { CopyAction } from "@/components/ui/ai-chat/icon-action"
import { MessageActions } from "@/components/ui/ai-chat/message-actions"
import {
  RetryAction,
  VersionSwitcher,
} from "@/components/ui/ai-chat/message-versions"
import { Button } from "@/components/ui/button"

const options = [
  "10 days to go until the holidays and the Lumi Holiday Kit still arrives in time. #holidaygift",
  "Ten days until the holidays: the Lumi Holiday Kit arrives within 2 business days, already wrapped. #holidaygift",
  "A gift guaranteed by the 24th: Lumi Holiday Kit, delivered in 2 days. #holidaygift",
]

function retryBlockedBecause(published: boolean, count: number) {
  if (published) return "The caption is already published"
  if (count === options.length)
    return "You already generated the 3 versions in your plan"
  return undefined
}

export default function RetryAndVersionsLockedAfterPublish() {
  const [count, setCount] = useState(2)
  const [shown, setShown] = useState(1)
  const [published, setPublished] = useState(false)
  const caption = options[shown]

  return (
    <div className="flex w-full max-w-xl flex-col items-start gap-3">
      <AgentMessage
        agentName="Community manager"
        className="w-full"
        actions={
          <MessageActions reveal="always">
            <VersionSwitcher
              value={shown}
              count={count}
              onValueChange={published ? undefined : setShown}
            />
            <CopyAction size="xs" side="bottom" text={caption} />
            <RetryAction
              onRetry={() => {
                setCount(count + 1)
                setShown(count)
              }}
              disabledReason={retryBlockedBecause(published, count)}
            />
          </MessageActions>
        }
      >
        <p>{caption}</p>
      </AgentMessage>
      {published ? (
        <p className="px-2 text-xs text-muted-foreground">
          Published on Instagram with version {shown + 1}.
        </p>
      ) : (
        <Button size="compact" onClick={() => setPublished(true)}>
          Publish this version
        </Button>
      )}
    </div>
  )
}
