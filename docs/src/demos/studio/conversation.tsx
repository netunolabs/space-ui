import { type ReactNode, type RefObject, useRef, useState } from "react"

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
import { isWorking } from "./threads"
import { TurnView } from "./turn"
import type { Studio } from "./use-studio"

type ConversationProps = { studio: Studio; agent: Agent; leading?: ReactNode }

export function Conversation({ studio, agent, leading }: ConversationProps) {
  const [draft, setDraft] = useState("")
  const column = useRef<ConversationColumnApi>(null)
  const composer = useRef<ComposerApi>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  const { name, description, hue } = agent.profile
  const thread = studio.threads[agent.id]
  const working = isWorking(thread, studio.now)
  const empty = thread.turns.length === 0
  const untitled = empty || thread.turns[0].scenario === agent.fallback

  const send = (text: string) => {
    if (!text.trim()) return
    studio.send(agent, text.trim())
    setDraft("")
    column.current?.scrollToBottom({ focus: false })
  }

  const input = (
    <Composer
      apiRef={composer}
      editorRef={field}
      hero={empty}
      label={`Mensagem para ${name}`}
      shortcut={null}
      placeholder={`Peça algo para ${name}…`}
      value={draft}
      onValueChange={setDraft}
      onSubmit={send}
      start={<ModelPicker models={models} defaultValue={models[0].value} />}
      end={
        <SendButton
          hasDraft={draft.trim() !== ""}
          working={working}
          stopHint={`Parar ${name}`}
          onSend={() => send(draft)}
          onStop={() => studio.dispatch(agent.id, { type: "stop" })}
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
          title={untitled ? "Nova conversa" : agent.title}
          leading={leading}
          onNewConversation={() => studio.dispatch(agent.id, { type: "reset" })}
        />
      }
      composer={
        empty ? undefined : (
          <>
            <Queue studio={studio} agent={agent} composer={composer} />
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
          label={`Conversa com ${name}`}
          apiRef={column}
          working={working}
        >
          {thread.turns.map((turn) => (
            <TurnView
              key={turn.id}
              turn={turn}
              now={studio.now}
              agent={agent}
              onSend={send}
            />
          ))}
        </ConversationColumn>
      )}
    </ChatScreen>
  )
}

type QueueProps = Omit<ConversationProps, "leading"> & {
  composer: RefObject<ComposerApi | null>
}

function Queue({ studio, agent, composer }: QueueProps) {
  return (
    <MessageQueue
      messages={studio.threads[agent.id].queue}
      agentName={agent.profile.name}
      onSendNow={({ id }) =>
        studio.dispatch(agent.id, { type: "send-queued", id })
      }
      onDelete={({ id }) =>
        studio.dispatch(agent.id, { type: "drop-queued", id })
      }
      finalFocus={() => composer.current?.editor()}
    />
  )
}
