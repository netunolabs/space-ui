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
  hue: "netuno",
  description:
    "Respondo comentários e mensagens, escrevo legendas e monto o calendário de posts da Lumi Cosméticos. Nada sai daqui sem a sua aprovação.",
}

const models: ModelOption[] = [
  {
    value: "opus-5.5",
    name: "Opus 5.5",
    description: "Para campanhas e textos longos",
  },
  {
    value: "sonnet-4.6",
    name: "Sonnet 4.6",
    description: "Mais rápido para respostas do dia a dia",
  },
]

const caption =
  "Presente pronto e sem correria: o Kit Natal Lumi chega em até 3 dias úteis e já vai embalado. Garanta o seu pelo link da bio. #KitNatal #PresenteDeNatal"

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
        // A tela divide a página com outro conteúdo: fora dela, o ⌘/Ctrl L fica com o navegador.
        pageShortcuts={false}
        header={
          <AgentHeader
            agent={agent}
            defaultTitle="Legendas de Natal"
            defaultFavorite={false}
          />
        }
        composer={
          <Composer
            label="Mensagem para o Community manager"
            shortcut={null}
            placeholder="Peça algo ao Community manager…"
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
          label="Conversa com Community manager"
          initialScroll="top"
          apiRef={column}
        >
          <UserMessage text="Agora escreve a legenda do post de Natal. Usa o que o pessoal comentou." />
          <WorkRow
            icon={IconMessageCircle}
            verb="Leu"
            object="48 comentários do post de ontem"
          />
          <AgentMessage agentName="Community manager">
            <p>
              Os comentários pedem duas coisas: saber se chega antes do Natal e
              se já vai embalado para presente. A legenda responde as duas:
            </p>
            <PostPreview
              handle="lumicosmeticos"
              media={[
                {
                  src: "/scenery/natural-arch.jpg",
                  alt: "Foto do carrossel do Kit Natal",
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
