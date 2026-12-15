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
  name: "Mídia paga",
  hue: "mare",
  description:
    "Cuido dos anúncios da Lumi Cosméticos no Meta e no Google: verba, públicos e relatórios. Nenhum real sai sem a sua aprovação.",
}

const models: ModelOption[] = [
  {
    value: "opus-5.5",
    name: "Opus 5.5",
    description: "Para planos de campanha e análises longas",
  },
  {
    value: "haiku-5",
    name: "Haiku 5",
    description: "Respostas rápidas do dia a dia",
  },
]

const REPLY_MS = 1400

const reply =
  "Anotado. Sigo acompanhando a campanha e te mando o resumo de novo na segunda de manhã."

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
      // A página das docs tem outros chats: fora da tela, o ⌘/Ctrl L fica com o navegador.
      pageShortcuts={false}
      header={
        <AgentHeader
          agent={agent}
          status={working ? "working" : "idle"}
          defaultTitle="Anúncios do Natal"
          defaultFavorite
        />
      }
      composer={
        <>
          <MessageQueue
            messages={conversation.queue}
            agentName="a Mídia paga"
            onSendNow={conversation.sendNow}
            onDelete={conversation.drop}
            finalFocus={() => composer.current?.editor()}
          />
          <Composer
            apiRef={composer}
            label="Mensagem para a Mídia paga"
            shortcut={null}
            placeholder="Peça algo à Mídia paga…"
            value={draft}
            onValueChange={setDraft}
            onSubmit={(text, { now }) => send(text, now)}
            start={<ModelPicker models={models} defaultValue="opus-5.5" />}
            end={
              <SendButton
                hasDraft={draft.trim() !== ""}
                working={working}
                stopHint="Parar a Mídia paga"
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
        label="Conversa com a Mídia paga"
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
          announcement="Mídia paga está trabalhando"
        />
      </ConversationColumn>
    </ChatScreen>
  )
}
