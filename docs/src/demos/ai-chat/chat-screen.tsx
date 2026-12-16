import { IconMessageCircle } from "@tabler/icons-react"
import { useRef, useState } from "react"

import {
  AgentHeader,
  type AgentProfile,
} from "@/components/ui/ai-chat/agent-header"
import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { ChatScreen } from "@/components/ui/ai-chat/chat-screen"
import { Composer } from "@/components/ui/ai-chat/composer"
import {
  ConversationColumn,
  type ConversationColumnApi,
} from "@/components/ui/ai-chat/conversation-column"
import {
  type ModelOption,
  ModelPicker,
} from "@/components/ui/ai-chat/model-picker"
import { PostPreview } from "@/components/ui/ai-chat/post-preview"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { WorkRow } from "@/components/ui/ai-chat/work-row"

const agent: AgentProfile = {
  name: "Community manager",
  hue: "uranus",
  description:
    "I reply to comments and messages, write captions and build the post calendar for Lumi Cosmetics. Nothing goes out without your approval.",
}

const models: ModelOption[] = [
  {
    value: "opus-5.5",
    name: "Opus 5.5",
    description: "For campaigns and long texts",
  },
  {
    value: "sonnet-4.6",
    name: "Sonnet 4.6",
    description: "Faster for everyday replies",
  },
]

const caption =
  "Ready-made gift, no rush: the Lumi Holiday Kit arrives in up to 3 business days, already wrapped. Get yours through the link in bio. #HolidayKit #HolidayGift"

export default function ChatScreenDemo() {
  const [draft, setDraft] = useState("")
  const [sent, setSent] = useState<string[]>([])
  const column = useRef<ConversationColumnApi>(null)

  const send = (text: string) => {
    if (!text.trim()) return
    setSent((messages) => [...messages, text.trim()])
    setDraft("")
    column.current?.scrollToBottom({ focus: false })
  }

  return (
    <div className="h-[640px] w-full max-w-xl overflow-hidden rounded-xl ring-1 ring-border">
      <ChatScreen
        // The screen shares the page with other content: outside it, ⌘/Ctrl L stays with the browser.
        pageShortcuts={false}
        header={
          <AgentHeader
            agent={agent}
            defaultTitle="Holiday captions"
            defaultFavorite={false}
          />
        }
        composer={
          <Composer
            label="Message to the Community manager"
            shortcut={null}
            placeholder="Ask the Community manager for something…"
            value={draft}
            onValueChange={setDraft}
            onSubmit={send}
            start={<ModelPicker models={models} defaultValue="opus-5.5" />}
            end={
              <SendButton
                hasDraft={draft.trim() !== ""}
                onSend={() => send(draft)}
              />
            }
          />
        }
      >
        <ConversationColumn
          label="Conversation with Community manager"
          initialScroll="top"
          apiRef={column}
        >
          <UserMessage text="Now write the caption for the holiday post. Use what people commented." />
          <WorkRow
            icon={IconMessageCircle}
            verb="Read"
            object="48 comments on yesterday's post"
          />
          <AgentMessage agentName="Community manager">
            <p>
              The comments ask two things: whether it arrives before the
              holidays and whether it comes gift-wrapped. The caption answers
              both:
            </p>
            <PostPreview
              handle="lumicosmetics"
              media={[
                {
                  src: "/scenery/natural-arch.jpg",
                  alt: "Photo of the Holiday Kit carousel",
                  width: 800,
                  height: 622,
                },
              ]}
              formats={["feed"]}
              defaultCaption={caption}
              status="draft"
              className="w-60"
            />
          </AgentMessage>
          {sent.map((text, index) => (
            <UserMessage key={`${index}-${text}`} text={text} />
          ))}
        </ConversationColumn>
      </ChatScreen>
    </div>
  )
}
