import { useEffect, useRef, useState } from "react"

import type {
  ApprovalChoice,
  ApprovalStatus,
} from "@/components/ui/ai-chat/action-approval"
import {
  AgentHeader,
  type AgentProfile,
} from "@/components/ui/ai-chat/agent-header"
import { formatTime } from "@/components/ui/ai-chat/chat-format"
import { ChatScreen } from "@/components/ui/ai-chat/chat-screen"
import { Composer, type ComposerApi } from "@/components/ui/ai-chat/composer"
import {
  ConversationColumn,
  type ConversationColumnApi,
} from "@/components/ui/ai-chat/conversation-column"
import { MessageQueue } from "@/components/ui/ai-chat/message-queue"
import {
  type ModelOption,
  ModelPicker,
} from "@/components/ui/ai-chat/model-picker"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import { WorkingIndicator } from "@/components/ui/ai-chat/working-indicator"
import { TurnList, useAgentTurns } from "./agent-turns"
import { OpeningTurn } from "./ai-chat.turn"

const agent: AgentProfile = {
  name: "Paid media",
  hue: "tide",
  description:
    "I look after the Lumi Cosmetics ads on Meta and Google: budget, audiences and reports. Not a dollar goes out without your approval.",
}

const models: ModelOption[] = [
  {
    value: "opus-5.5",
    name: "Opus 5.5",
    description: "For campaign plans and long analyses",
  },
  {
    value: "haiku-5",
    name: "Haiku 5",
    description: "Quick everyday answers",
  },
]

const REPLY_MS = 1400

const reply =
  "Noted. I'll keep watching the campaign and send you the summary again on Monday morning."

function useConversation() {
  const work = useAgentTurns(REPLY_MS)
  const [approval, setApproval] = useState<ApprovalStatus>("pending")
  const [choice, setChoice] = useState<ApprovalChoice>()
  const [activatedAt, setActivatedAt] = useState<string>()
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(window.clearTimeout), [])

  const later = (run: () => void, ms: number) => {
    timers.current.push(window.setTimeout(run, ms))
  }

  const answer = (next: ApprovalChoice, done: ApprovalStatus) => {
    setChoice(next)
    setApproval("resolving")
    later(() => {
      setActivatedAt(formatTime(new Date()))
      setApproval(done)
    }, 600)
  }
  return { ...work, approval, choice, activatedAt, answer }
}

export default function AiChatProduct() {
  const conversation = useConversation()
  const [draft, setDraft] = useState("")
  const column = useRef<ConversationColumnApi>(null)
  const composer = useRef<ComposerApi>(null)
  const { working } = conversation

  const send = (text: string, now = false) => {
    if (!text.trim()) return
    conversation.send(text.trim(), () => reply, now)
    setDraft("")
    column.current?.scrollToBottom({ focus: false })
  }

  return (
    <ChatScreen
      // The docs page has other chats: off screen, ⌘/Ctrl L stays with the browser.
      pageShortcuts={false}
      header={
        <AgentHeader
          agent={agent}
          status={working ? "working" : "idle"}
          defaultTitle="Holiday ads"
          defaultFavorite
        />
      }
      composer={
        <>
          <MessageQueue
            messages={conversation.queue}
            agentName="Paid media"
            onSendNow={conversation.sendNow}
            onDelete={conversation.drop}
            finalFocus={() => composer.current?.editor()}
          />
          <Composer
            apiRef={composer}
            label="Message to Paid media"
            shortcut={null}
            placeholder="Ask Paid media for something…"
            value={draft}
            onValueChange={setDraft}
            onSubmit={(text, { now }) => send(text, now)}
            start={<ModelPicker models={models} defaultValue="opus-5.5" />}
            end={
              <SendButton
                hasDraft={draft.trim() !== ""}
                working={working}
                stopHint="Stop Paid media"
                onSend={() => send(draft)}
                onStop={conversation.stop}
                onOption={(option) => {
                  if (option === "now") send(draft, true)
                }}
              />
            }
          />
        </>
      }
    >
      <ConversationColumn
        label="Conversation with Paid media"
        apiRef={column}
        working={working}
      >
        <OpeningTurn
          approval={conversation.approval}
          choice={conversation.choice}
          activatedAt={conversation.activatedAt}
          onApprove={() => conversation.answer("approve", "approved")}
          onDeny={() => conversation.answer("deny", "declined")}
        />
        <TurnList turns={conversation.turns} agent={agent} />
        <WorkingIndicator
          visible={working}
          announcement="Paid media is working"
        />
      </ConversationColumn>
    </ChatScreen>
  )
}
