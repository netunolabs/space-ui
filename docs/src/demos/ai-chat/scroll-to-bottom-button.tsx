import { IconBrain, IconBrandMeta } from "@tabler/icons-react"
import { type UIEvent, useLayoutEffect, useRef, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import {
  formatCurrency,
  formatPercent,
} from "@/components/ui/ai-chat/chat-format"
import { ScrollToBottom } from "@/components/ui/ai-chat/scroll-to-bottom"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { WorkRow } from "@/components/ui/ai-chat/work-row"

const atBottom = (node: HTMLElement) =>
  node.scrollHeight - node.scrollTop - node.clientHeight <= 4

export default function ScrollToBottomButtonDemo() {
  const viewport = useRef<HTMLDivElement>(null)
  const [atEnd, setAtEnd] = useState(false)
  const [unseen, setUnseen] = useState(2)

  const onScroll = (event: UIEvent<HTMLElement>) => {
    const end = atBottom(event.currentTarget)
    setAtEnd(end)
    if (end) setUnseen(0)
  }

  // A conversation that fits without scrolling fires no scroll event: measure once on mount.
  useLayoutEffect(() => {
    if (viewport.current && atBottom(viewport.current)) {
      setAtEnd(true)
      setUnseen(0)
    }
  }, [])

  const goToEnd = () => {
    const node = viewport.current
    node?.scrollTo({ top: node.scrollHeight, behavior: "smooth" })
    node?.focus({ preventScroll: true })
  }

  return (
    <div className="relative h-64 w-full max-w-xl overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
      <div
        ref={viewport}
        role="log"
        aria-label="Conversation with Paid media"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the log scrolls by keyboard, and the button returns the focus to it
        tabIndex={0}
        onScroll={onScroll}
        className="flex h-full flex-col gap-2 overflow-y-auto p-4 outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ring"
      >
        <UserMessage text="Analyze this week's holiday ads" />
        <WorkRow
          icon={IconBrandMeta}
          verb="Read"
          object="3 campaigns on Meta Ads"
        />
        <AgentMessage agentName="Paid media">
          <p>
            Starting with the carousel: it converts best, with a cost per
            purchase of {formatCurrency(16.2)} and a CTR of {formatPercent(2.9)}
            .
          </p>
          <p>
            The 30 s video spends more and sells less: a CTR of{" "}
            {formatPercent(1.7)} with the same audience and the same budget.
          </p>
        </AgentMessage>
        <WorkRow icon={IconBrain} verb="Thought for 5 s" />
        <AgentMessage agentName="Paid media">
          <p>
            In short: scale the carousel and pause the 30 s video. I left the
            proposal ready for you to approve.
          </p>
        </AgentMessage>
      </div>
      <ScrollToBottom visible={!atEnd} newCount={unseen} onClick={goToEnd} />
    </div>
  )
}
