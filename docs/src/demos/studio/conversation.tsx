import { type RefObject, useRef, useState } from "react"

import { AgentHeader } from "@/components/ui/ai-chat/agent-header"
import { ChatScreen } from "@/components/ui/ai-chat/chat-screen"
import { Composer, type ComposerApi } from "@/components/ui/ai-chat/composer"
import {
  ConversationColumn,
  type ConversationColumnApi,
} from "@/components/ui/ai-chat/conversation-column"
import { EmptyConversation } from "@/components/ui/ai-chat/empty-conversation"
import { MessageQueue } from "@/components/ui/ai-chat/message-queue"
import { ModelPicker } from "@/components/ui/ai-chat/model-picker"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import { type Agent, models } from "./agents"
import { TurnView } from "./turn"
import { type ThreadState, useThread } from "./use-thread"

export function Conversation({ agent }: { agent: Agent }) {
  const state = useThread(agent)
  const [draft, setDraft] = useState("")
  const column = useRef<ConversationColumnApi>(null)
  const composer = useRef<ComposerApi>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  const { name, description, hue } = agent.profile
  const { thread, working } = state
  const empty = thread.turns.length === 0
  const untitled = empty || thread.turns[0].scenario === agent.fallback

  const send = (text: string) => {
    if (!text.trim()) return
    state.send(text.trim())
    setDraft("")
    column.current?.scrollToBottom({ focus: false })
  }

  const input = (
    <Composer
      apiRef={composer}
      editorRef={field}
      hero={empty}
      label={`Message to ${name}`}
      shortcut={null}
      placeholder={`Ask ${name} for something…`}
      value={draft}
      onValueChange={setDraft}
      onSubmit={send}
      start={<ModelPicker models={models} defaultValue={models[0].value} />}
      end={
        <SendButton
          hasDraft={draft.trim() !== ""}
          working={working}
          stopHint={`Stop ${name}`}
          onSend={() => send(draft)}
          onStop={() => state.dispatch({ type: "stop" })}
        />
      }
    />
  )

  return (
    <ChatScreen
      pageShortcuts={false}
      header={
        <AgentHeader
          agent={agent.profile}
          status={working ? "working" : "idle"}
          title={untitled ? "New conversation" : agent.title}
          onNewConversation={() => state.dispatch({ type: "reset" })}
        />
      }
      composer={
        empty ? undefined : (
          <>
            <Queue state={state} agent={agent} composer={composer} />
            {input}
          </>
        )
      }
    >
      {empty ? (
        <EmptyConversation
          name={name}
          description={description}
          hue={hue}
          suggestions={agent.suggestions}
          accounts={agent.accounts}
          typing={draft.trim() !== ""}
          composer={input}
          composerRef={field}
          onSuggestionSelect={({ prompt }) => setDraft(prompt)}
          onSuggestionSend={({ prompt }) => send(prompt)}
        />
      ) : (
        <ConversationColumn
          label={`Conversation with ${name}`}
          apiRef={column}
          working={working}
        >
          {thread.turns.map((turn) => (
            <TurnView
              key={turn.id}
              turn={turn}
              now={state.now}
              agent={agent}
              onSend={send}
            />
          ))}
        </ConversationColumn>
      )}
    </ChatScreen>
  )
}

type QueueProps = {
  state: ThreadState
  agent: Agent
  composer: RefObject<ComposerApi | null>
}

function Queue({ state, agent, composer }: QueueProps) {
  return (
    <MessageQueue
      messages={state.thread.queue}
      agentName={agent.profile.name}
      onSendNow={({ id }) => state.dispatch({ type: "send-queued", id })}
      onDelete={({ id }) => state.dispatch({ type: "drop-queued", id })}
      finalFocus={() => composer.current?.editor()}
    />
  )
}
