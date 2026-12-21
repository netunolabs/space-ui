import { IconListSearch, IconMessage2 } from "@tabler/icons-react"
import { cn } from "cn"
import { type ReactNode, type RefObject, useRef } from "react"

import { AgentHeader } from "@/components/ui/ai-chat/agent-header"
import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { ChatScreen } from "@/components/ui/ai-chat/chat-screen"
import { Composer } from "@/components/ui/ai-chat/composer"
import {
  ConversationColumn,
  type ConversationColumnApi,
} from "@/components/ui/ai-chat/conversation-column"
import { ConversationError } from "@/components/ui/ai-chat/conversation-error"
import { EmptyConversation } from "@/components/ui/ai-chat/empty-conversation"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import type { SidePanelLayoutProps } from "@/components/ui/ai-chat/side-panel"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { WorkingIndicator } from "@/components/ui/ai-chat/working-indicator"
import { Button } from "@/components/ui/button"
import type { Agent, Conversation, Turn } from "./inspector.data"
import { duration, firstText } from "./inspector.panel"
import { eventsOf, stateOf } from "./inspector.state"

const textOf = (turn: Turn) =>
  eventsOf(turn)
    .filter(({ kind }) => kind === "text")
    .map(({ detail }) => (detail as { delta: string }).delta)
    .join("")

function waitingFor(turn: Turn) {
  const last = eventsOf(turn).at(-1)
  if (last?.kind === "tool_call") return `Running ${last.summary}…`
  if (last?.kind === "session" || last?.kind === "tool_result")
    return "Thinking…"
  return "Starting the machine…"
}

function summaryOf(turn: Turn) {
  const state = stateOf(turn)
  const text = firstText(turn)
  if (state === "running") return "Live"
  if (state === "stopped") return "Stopped"
  return text
    ? `${duration(text)} to first text`
    : `Failed in ${duration(turn.total)}`
}

type ReplyProps = {
  turn: Turn
  agent: Agent
  inspected: boolean
  onInspect: () => void
}

function Reply({ turn, agent, inspected, onInspect }: ReplyProps) {
  const text = textOf(turn)
  const state = stateOf(turn)
  return (
    <div className="flex min-w-0 flex-col gap-1">
      {text && (
        <AgentMessage
          agentName={agent.name}
          hue={agent.hue}
          headingLevel={2}
          streaming={state === "running"}
        >
          <p>{text}</p>
        </AgentMessage>
      )}
      {state === "failed" && (
        <ConversationError
          severity="blocking"
          live={false}
          title={turn.failure?.message}
          description={
            <code className="font-mono text-xs">
              {turn.failure?.code} · HTTP&nbsp;{turn.status}
            </code>
          }
        />
      )}
      <Button
        variant="quiet"
        size="xs"
        aria-pressed={inspected}
        onClick={onInspect}
        className={cn(
          "mx-0.5 max-w-full self-start font-normal text-muted-foreground",
          inspected && "bg-state-active text-foreground",
        )}
      >
        <IconListSearch aria-hidden="true" />
        <span className="sr-only">Inspect the turn: </span>
        <span className="truncate">{summaryOf(turn)}</span>
      </Button>
    </div>
  )
}

type TurnsProps = {
  conversation: Conversation
  agent: Agent
  inspected?: Turn
  onInspect: (id: string) => void
  apiRef: RefObject<ConversationColumnApi | null>
}

function Turns({
  conversation,
  agent,
  inspected,
  onInspect,
  apiRef,
}: TurnsProps) {
  const last = conversation.turns.at(-1)
  const working = last !== undefined && stateOf(last) === "running"
  return (
    <ConversationColumn
      key={conversation.id}
      apiRef={apiRef}
      label={`Conversation with ${agent.name}`}
      working={working}
    >
      {conversation.turns.flatMap((turn) => [
        <UserMessage
          key={`${turn.id}-question`}
          headingLevel={2}
          text={turn.question}
        />,
        <Reply
          key={turn.id}
          turn={turn}
          agent={agent}
          inspected={turn.id === inspected?.id}
          onInspect={() => onInspect(turn.id)}
        />,
      ])}
      <WorkingIndicator
        visible={working && !textOf(last)}
        label={last && waitingFor(last)}
        announcement={`${agent.name} is working`}
        turnId={last?.id}
      />
    </ConversationColumn>
  )
}

type InspectorChatProps = Omit<TurnsProps, "conversation" | "apiRef"> & {
  conversation?: Conversation
  draft: string
  onDraftChange: (text: string) => void
  onSend: (text: string) => void
  onStop: (id: string) => void
  /** Before the agent: the button that opens the menu on a narrow frame. */
  leading?: ReactNode
  panel: ReactNode
  panelLayout: Omit<SidePanelLayoutProps, "children" | "panel">
}

export function InspectorChat({
  conversation,
  agent,
  inspected,
  onInspect,
  draft,
  onDraftChange,
  onSend,
  onStop,
  leading,
  panel,
  panelLayout,
}: InspectorChatProps) {
  const editor = useRef<HTMLTextAreaElement>(null)
  const column = useRef<ConversationColumnApi>(null)
  const last = conversation?.turns.at(-1)
  const running = last && stateOf(last) === "running" ? last : undefined
  const ready = draft.trim() !== "" && !running

  const send = (text: string) => {
    onSend(text.trim())
    column.current?.scrollToBottom({ focus: false })
  }

  return (
    <ChatScreen
      // The docs page has other chats: off screen, ⌘/Ctrl L stays with the browser.
      pageShortcuts={false}
      panel={panel}
      panelLayout={panelLayout}
      header={
        <AgentHeader
          agent={{ name: agent.name, hue: agent.hue, description: agent.about }}
          status={running ? "working" : "idle"}
          folded={false}
          leading={leading}
        />
      }
      composer={
        <Composer
          label={`Message to ${agent.name}`}
          placeholder="Ask something…"
          shortcut={null}
          value={draft}
          onValueChange={onDraftChange}
          canSubmit={ready}
          onSubmit={send}
          editorRef={editor}
          end={
            <SendButton
              hasDraft={ready}
              working={running !== undefined}
              stopHint={`Stop ${agent.name}`}
              onSend={() => send(draft)}
              onStop={() => running && onStop(running.id)}
            />
          }
        />
      }
    >
      {conversation ? (
        <Turns
          conversation={conversation}
          agent={agent}
          inspected={inspected}
          onInspect={onInspect}
          apiRef={column}
        />
      ) : (
        <EmptyConversation
          name={agent.name}
          description="Starts a new machine"
          hue={agent.hue}
          suggestions={[
            {
              id: agent.id,
              icon: IconMessage2,
              title: agent.suggestion,
              hint: `Runs ${agent.tool.name}`,
              prompt: agent.suggestion,
            },
          ]}
          typing={draft !== ""}
          composerRef={editor}
          onSuggestionSelect={({ prompt }) => onDraftChange(prompt)}
          onSuggestionSend={({ prompt }) => send(prompt)}
        />
      )}
    </ChatScreen>
  )
}
