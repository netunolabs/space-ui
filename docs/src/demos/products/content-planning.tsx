import { useEffect, useRef, useState } from "react"

import {
  AgentHeader,
  type AgentProfile,
} from "@/components/ui/ai-chat/agent-header"
import { ChatScreen } from "@/components/ui/ai-chat/chat-screen"
import { Composer, type ComposerApi } from "@/components/ui/ai-chat/composer"
import type { CalendarPost } from "@/components/ui/ai-chat/content-calendar"
import {
  ConversationColumn,
  type ConversationColumnApi,
} from "@/components/ui/ai-chat/conversation-column"
import { MessageQueue } from "@/components/ui/ai-chat/message-queue"
import type { PlanStatus } from "@/components/ui/ai-chat/plan-review"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import { WorkingIndicator } from "@/components/ui/ai-chat/working-indicator"
import { TurnList, useAgentTurns } from "./agent-turns"
import { AGENT, firstWeek, PlanTurn } from "./content-planning.turn"

const agent: AgentProfile = {
  name: AGENT,
  hue: "saturn",
  description:
    "I plan and write the posts for High Tide Inn on Instagram and TikTok. Nothing goes live without your approval.",
}

const replies = {
  adjusted:
    "I adjusted the plan with what you asked for. It's still waiting for your OK right above.",
  noted:
    "Got it. I'll take that into account in the plan for the first week of January.",
}

function usePlanning() {
  const work = useAgentTurns(1300)
  const [posts, setPosts] = useState(firstWeek)
  const [status, setStatus] = useState<PlanStatus>("pending")
  const liveStatus = useRef(status)
  const [planOpen, setPlanOpen] = useState(true)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(window.clearTimeout), [])

  const after = (ms: number, run: () => void) => {
    timers.current.push(window.setTimeout(run, ms))
  }
  const changeStatus = (next: PlanStatus) => {
    liveStatus.current = next
    setStatus(next)
  }

  const move = (post: CalendarPost, to: { date: string; time: string }) =>
    setPosts((week) =>
      week.map((item) => (item.id === post.id ? { ...item, ...to } : item)),
    )
  const remove = (post: CalendarPost) =>
    setPosts((week) => week.filter((item) => item.id !== post.id))

  const approve = () => {
    changeStatus("resolving")
    after(700, () => {
      changeStatus("approved")
      setPosts((week) =>
        week.map((item) =>
          item.status === "existing" ? item : { ...item, status: "approved" },
        ),
      )
    })
  }

  const ask = (text: string, now: boolean) => {
    const adjusting = status === "adjusting"
    const reply = () => {
      if (!adjusting || liveStatus.current !== "adjusting") return replies.noted
      changeStatus("pending")
      setPlanOpen(true)
      return replies.adjusted
    }
    work.send(text, reply, now)
  }

  const adjust = () => changeStatus("adjusting")

  return {
    ...work,
    posts,
    status,
    planOpen,
    setPlanOpen,
    move,
    remove,
    approve,
    adjust,
    ask,
  }
}

function headerStatus(working: boolean, status: PlanStatus) {
  if (working) return "working"
  return status === "pending" || status === "adjusting" ? "waiting" : "idle"
}

export default function ContentPlanningProduct() {
  const planning = usePlanning()
  const [draft, setDraft] = useState("")
  const column = useRef<ConversationColumnApi>(null)
  const composer = useRef<ComposerApi>(null)
  const { status, working } = planning

  const adjust = () => {
    planning.adjust()
    setDraft("Change in the plan: ")
    composer.current?.focus()
  }

  const send = (text: string, now = false) => {
    if (!text.trim()) return
    planning.ask(text.trim(), now)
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
          status={headerStatus(working, status)}
          defaultTitle="New Year's Eve posts"
        />
      }
      composer={
        <>
          <MessageQueue
            messages={planning.queue}
            agentName={AGENT}
            onSendNow={planning.sendNow}
            onDelete={planning.drop}
            finalFocus={() => composer.current?.editor()}
          />
          <Composer
            apiRef={composer}
            label={`Message to ${AGENT}`}
            shortcut={null}
            placeholder="Ask for a post, a new time or a caption…"
            value={draft}
            onValueChange={setDraft}
            onSubmit={(text, { now }) => send(text, now)}
            end={
              <SendButton
                hasDraft={draft.trim() !== ""}
                working={working}
                stopHint={`Stop ${AGENT}`}
                onSend={() => send(draft)}
                onStop={planning.stop}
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
        label={`Conversation with ${AGENT}`}
        apiRef={column}
        initialScroll="top"
        working={working}
      >
        <PlanTurn
          posts={planning.posts}
          status={status}
          planOpen={planning.planOpen}
          onPlanOpenChange={planning.setPlanOpen}
          onMove={planning.move}
          onRemove={planning.remove}
          onApprove={planning.approve}
          onAdjust={adjust}
        />
        <TurnList turns={planning.turns} agent={agent} />
        <WorkingIndicator
          visible={working}
          announcement={`${AGENT} is working`}
        />
      </ConversationColumn>
    </ChatScreen>
  )
}
