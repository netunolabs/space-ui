import {
  IconBulb,
  IconChartBar,
  IconMessageCircle,
  IconPencil,
  IconPlus,
} from "@tabler/icons-react"
import { useRef, useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import {
  type ConnectedAccount,
  EmptyConversation,
  type EmptyConversationSuggestion,
} from "@/components/ui/ai-chat/empty-conversation"
import {
  type ModelOption,
  ModelPicker,
} from "@/components/ui/ai-chat/model-picker"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { WorkingIndicator } from "@/components/ui/ai-chat/working-indicator"
import { Button } from "@/components/ui/button"

const suggestions: EmptyConversationSuggestion[] = [
  {
    id: "weekly",
    icon: IconChartBar,
    title: "Resumo da semana no Instagram",
    hint: "Alcance, salvamentos e top 3 posts",
    prompt:
      "Resumo da semana no Instagram: alcance, salvamentos e os 3 posts que mais renderam.",
    requires: "Instagram",
  },
  {
    id: "comments",
    icon: IconMessageCircle,
    title: "Responder comentários pendentes",
    hint: "32 novos desde ontem",
    prompt:
      "Responder comentários pendentes: são 32 novos desde ontem. Me mostre as respostas antes de publicar.",
    requires: "Instagram",
  },
  {
    id: "christmas",
    icon: IconBulb,
    title: "Ideias de posts para o Natal",
    hint: "5 pautas com legenda",
    prompt:
      "Ideias de posts para o Natal: 5 pautas, cada uma com legenda e hashtags.",
  },
  {
    id: "caption",
    icon: IconPencil,
    title: "Revisar a legenda de um post",
    hint: "Cole o texto ou cite com @",
    prompt: "Revisar a legenda de um post: ",
  },
]

const accounts: ConnectedAccount[] = [
  { label: "@lumicosmeticos no Instagram", platform: "Instagram" },
  { label: "Meta Ads", platform: "Meta Ads" },
]

const models: ModelOption[] = [
  {
    value: "opus-5.5",
    name: "Opus 5.5",
    description: "Para planejar a campanha e escrever com calma",
  },
  {
    value: "haiku-4.5",
    name: "Haiku 4.5",
    description: "Respostas curtas em segundos",
  },
]

export default function EmptyStateDemo() {
  const [draft, setDraft] = useState("")
  const [sent, setSent] = useState<string | null>(null)
  const [working, setWorking] = useState(false)
  // Ao abrir, o foco fica onde a página o deixou; ao recomeçar, o botão sai do DOM e o foco vai ao composer.
  const [restarted, setRestarted] = useState(false)
  const field = useRef<HTMLTextAreaElement>(null)

  const send = (text: string) => {
    if (!text.trim()) return
    setSent(text.trim())
    setWorking(true)
    setDraft("")
  }

  const composer = (
    <Composer
      editorRef={field}
      hero={sent === null}
      label="Mensagem para o Community manager"
      placeholder="Peça algo ao Community manager…"
      value={draft}
      onValueChange={setDraft}
      onSubmit={send}
      start={
        <ModelPicker
          models={models}
          defaultValue="opus-5.5"
          defaultEffort="medium"
        />
      }
      end={
        <SendButton
          hasDraft={draft.trim() !== ""}
          working={working}
          onSend={() => send(draft)}
          onStop={() => setWorking(false)}
        />
      }
    />
  )

  if (sent !== null)
    return (
      <div className="grid w-full max-w-160 gap-4 rounded-xl bg-background px-4 pt-3 pb-4 ring-1 ring-border">
        <Button
          variant="quiet"
          size="compact"
          className="justify-self-end"
          onClick={() => {
            setSent(null)
            setWorking(false)
            setRestarted(true)
          }}
        >
          <IconPlus aria-hidden="true" />
          Nova conversa
        </Button>
        <UserMessage text={sent} />
        <WorkingIndicator
          visible={working}
          announcement="Community manager está trabalhando"
        />
        {composer}
      </div>
    )

  return (
    <div className="flex w-full max-w-160 rounded-xl bg-background ring-1 ring-border">
      <EmptyConversation
        name="Community manager"
        description="Cuida do Instagram da Lumi: posts, comentários e mensagens."
        suggestions={suggestions}
        accounts={accounts}
        typing={draft.trim() !== ""}
        composer={composer}
        composerRef={field}
        autoFocusComposer={restarted}
        onSuggestionSelect={(suggestion) => setDraft(suggestion.prompt)}
        onSuggestionSend={(suggestion) => send(suggestion.prompt)}
      />
    </div>
  )
}
