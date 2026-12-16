import { useRef, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { useRetryFocus } from "@/components/ui/ai-chat/chat-hooks"
import { Composer, type ComposerApi } from "@/components/ui/ai-chat/composer"
import {
  ComposerSkeleton,
  ConversationLoadError,
  ConversationSkeleton,
} from "@/components/ui/ai-chat/conversation-skeleton"
import { UserMessage } from "@/components/ui/ai-chat/user-message"

type Load = "failed" | "loading" | "ready"

export default function ConversationLoadingFailedToOpen() {
  const [load, setLoad] = useState<Load>("failed")
  const pane = useRef<HTMLElement>(null)
  const composer = useRef<ComposerApi>(null)
  const keepFocus = useRetryFocus(load, {
    container: pane,
    target: (next) =>
      next === "ready" ? composer.current?.editor() : pane.current,
    settled: (next) => next !== "loading",
  })

  const retry = () => {
    keepFocus()
    setLoad("loading")
    window.setTimeout(() => setLoad("ready"), 1800)
  }

  return (
    <section
      ref={pane}
      aria-label="December budget conversation"
      tabIndex={-1}
      className="grid w-full max-w-xl gap-4 rounded-xl bg-background p-4 ring-1 ring-border outline-none"
    >
      {load === "failed" && (
        <ConversationLoadError
          description="The connection dropped halfway through. Nothing was lost."
          onRetry={retry}
        />
      )}
      {load === "loading" && <ConversationSkeleton />}
      {load === "ready" && (
        <>
          <UserMessage text="How much of the December budget is left?" />
          <AgentMessage agentName="Paid media">
            <p>
              There's $3,180 left of the month's $12,000. At the current pace,
              the budget runs out on the 27th, four days before the end of the
              month.
            </p>
          </AgentMessage>
        </>
      )}
      {load === "ready" ? (
        <Composer
          apiRef={composer}
          label="Message to Paid media"
          placeholder="Ask Paid media for something…"
        />
      ) : (
        <ComposerSkeleton />
      )}
    </section>
  )
}
