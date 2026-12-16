import { useEffect, useState } from "react"

import {
  AgentMessage,
  AgentMessageActions,
} from "@/components/ui/ai-chat/agent-message"
import {
  type RenderMarkdown,
  StreamingText,
} from "@/components/ui/ai-chat/streaming-text"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { WorkingIndicator } from "@/components/ui/ai-chat/working-indicator"

const reply = `Here are the 3 captions:

1. **Warm:** The holidays are about caring for the people we love. The Lumi Holiday Kit comes with moisturizer, serum and room for a note from you.
2. **Direct:** Lumi Holiday Kit: 3 products, 1 present ready to give. Free shipping until Dec 18.
3. **Playful:** Secret Santa solved in 1 click. The Holiday Kit comes already wrapped.

For the hashtags, I suggest \`#LumiHolidayKit\`, \`#HolidayGift\` and \`#SkincareBrazil\`.`

const EMPHASIS = /(\*\*[^*]+\*\*|`[^`]+`)/

function inline(text: string) {
  return text.split(EMPHASIS).map((part, index) => {
    const key = `${index}:${part}`
    if (part.startsWith("**"))
      return <strong key={key}>{part.slice(2, -2)}</strong>
    if (part.startsWith("`")) return <code key={key}>{part.slice(1, -1)}</code>
    return part
  })
}

const ITEM = /^\d+\.\s+/

/* The tail still arriving may bring the list and the next paragraph in the same block. */
function blocksOf(markdown: string) {
  let at = 0
  return markdown.split("\n\n").map((text) => {
    const block = { at, text: text.trim() }
    at += text.length + 2
    return block
  })
}

// In the app, `renderMarkdown` is react-markdown with GFM; here, a minimal reader of paragraphs, lists and bold.
const renderMarkdown: RenderMarkdown = (markdown) =>
  blocksOf(markdown)
    .filter((block) => block.text)
    .map(({ at, text }) => {
      const items = text.split("\n").filter((line) => ITEM.test(line))
      if (items.length === 0)
        return <p key={at}>{inline(text.replaceAll("\n", " "))}</p>
      // The list only grows at the end while it arrives: the position, not the written number, is the key.
      return (
        <ol key={at} start={Number.parseInt(items[0], 10)}>
          {items.map((item, index) => (
            <li key={index}>{inline(item.replace(ITEM, ""))}</li>
          ))}
        </ol>
      )
    })

// Simulates the chunks that arrive from the model; in the app, the text comes from the reply stream.
function useReplyStream(full: string) {
  const [length, setLength] = useState(0)
  useEffect(() => {
    if (length >= full.length) return
    const timer = window.setTimeout(
      () => setLength((current) => Math.min(full.length, current + 3)),
      45,
    )
    return () => window.clearTimeout(timer)
  }, [length, full])
  return {
    text: full.slice(0, length),
    streaming: length < full.length,
    restart: () => setLength(0),
  }
}

export default function StreamingMarkdownDemo() {
  const stream = useReplyStream(reply)

  return (
    <div className="grid min-h-80 w-full max-w-xl content-start gap-4">
      <UserMessage text="Create 3 captions for the Holiday Kit" />
      <div>
        <AgentMessage
          agentName="Community manager"
          streaming={stream.streaming}
          actions={
            <AgentMessageActions
              text={reply}
              reveal="always"
              time="2026-12-10T14:32:00-03:00"
              onRetry={stream.restart}
            />
          }
        >
          <StreamingText
            text={stream.text}
            streaming={stream.streaming}
            renderMarkdown={renderMarkdown}
          />
        </AgentMessage>
        <WorkingIndicator visible={stream.streaming} />
      </div>
    </div>
  )
}
