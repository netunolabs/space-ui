import { IconRefresh } from "@tabler/icons-react"
import { useEffect, useRef, useState } from "react"

import { useMergedRef } from "@/components/ui/ai-chat/chat-hooks"
import { ChatProse } from "@/components/ui/ai-chat/chat-prose"
import { ScrollToBottom } from "@/components/ui/ai-chat/scroll-to-bottom"
import {
  StreamingText,
  useFollowEnd,
} from "@/components/ui/ai-chat/streaming-text"
import { Button } from "@/components/ui/button"

const report = [
  "December report for Lumi's Instagram, up to the 14th.",
  "Reach added up to 182K accounts, 23% above November. The Holiday Kit Reels made up almost half of that, led by the gift wrapping tutorial.",
  "Saves rose more than reach: 4.1K, against 2.6K last month. The gift carousels by price range are the most saved format.",
  "Comments asking about price and delivery time doubled. I replied to 318 of them, and 12 exchange questions went to support.",
  "For the second half of the month, I suggest repeating the gift carousel until the 20th and switching to New Year content after the holidays.",
].join("\n\n")

const asParagraph = (markdown: string) => <p>{markdown}</p>

export default function StreamingMarkdownFollowEnd() {
  const [length, setLength] = useState(report.length)
  const streaming = length < report.length
  const follow = useFollowEnd<HTMLElement>()
  const viewport = useRef<HTMLElement>(null)
  const viewportRef = useMergedRef(viewport, follow.ref)

  useEffect(() => {
    if (!streaming) return
    const timer = window.setInterval(
      () => setLength((current) => Math.min(report.length, current + 5)),
      35,
    )
    return () => window.clearInterval(timer)
  }, [streaming])

  const jumpToEnd = () => {
    follow.scrollToEnd()
    viewport.current?.focus({ preventScroll: true })
  }

  return (
    <div className="grid w-full max-w-md justify-items-start gap-3">
      <div className="relative w-full">
        <section
          ref={viewportRef}
          aria-label="Preview of the December report"
          aria-busy={streaming}
          // biome-ignore lint/a11y/noNoninteractiveTabindex: the preview scrolls by keyboard, and the button returns the focus to it
          tabIndex={0}
          className="h-56 overflow-y-auto rounded-xl bg-background p-4 ring-1 ring-border outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ChatProse>
            <StreamingText
              text={report.slice(0, length)}
              streaming={streaming}
              renderMarkdown={asParagraph}
            />
          </ChatProse>
        </section>
        <ScrollToBottom
          visible={!follow.pinned}
          working={streaming}
          onClick={jumpToEnd}
        />
      </div>
      <Button
        size="compact"
        variant="outline"
        disabled={streaming}
        focusableWhenDisabled
        onClick={() => {
          setLength(0)
          follow.scrollToEnd()
        }}
      >
        <IconRefresh aria-hidden="true" />
        Generate again
      </Button>
    </div>
  )
}
