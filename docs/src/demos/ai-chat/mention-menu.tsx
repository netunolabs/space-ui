import {
  IconCalendarTime,
  IconClipboardList,
  IconFileTypePdf,
  IconListCheck,
  IconSpeakerphone,
} from "@tabler/icons-react"
import {
  type TextEditorAdapter,
  textFieldAdapter,
} from "@ui-sdk/react/trigger-menu"
import { useCallback, useState } from "react"

import {
  formatBytes,
  formatCurrency,
  formatDay,
} from "@/components/ui/ai-chat/chat-format"
import { Composer } from "@/components/ui/ai-chat/composer"
import {
  type MentionGroup,
  type MentionItem,
  MentionMenu,
} from "@/components/ui/ai-chat/mention-menu"

const daily = (amount: number) =>
  `${formatCurrency(amount, { cents: false })}/dia`

const everything: MentionGroup[] = [
  {
    id: "agents",
    label: "Agentes",
    items: [
      {
        value: "pesquisa-de-pauta",
        label: "Pesquisa de pauta",
        context: "trabalhando",
        kind: "Agente",
        avatar: "agent",
        hue: "saturno",
      },
    ],
  },
  {
    id: "campaigns",
    label: "Campanhas",
    items: [
      {
        value: "natal-2026",
        label: "Natal 2026",
        context: `ativa · ${daily(1200)}`,
        kind: "Campanha",
        icon: IconSpeakerphone,
        status: "success",
      },
      {
        value: "kit-natal-remarketing",
        label: "Kit Natal: remarketing",
        context: `pausada · ${daily(300)}`,
        kind: "Campanha",
        icon: IconSpeakerphone,
        status: "warning",
      },
    ],
  },
  {
    id: "posts",
    label: "Posts",
    items: [
      {
        value: "carrossel-kit-natal",
        label: "Carrossel Kit Natal",
        context: formatDay("2026-12-03"),
        kind: "Post",
        image: "/scenery/natural-arch.jpg",
      },
      {
        value: "reels-kit-natal",
        label: "Reels: abrindo o Kit Natal",
        context: formatDay("2026-12-05"),
        kind: "Post",
        image: "/scenery/twilight.jpg",
      },
    ],
  },
  {
    id: "files",
    label: "Arquivos da marca",
    items: [
      {
        value: "natal-moodboard",
        label: "natal-moodboard.pdf",
        context: formatBytes(2_516_582),
        kind: "Arquivo",
        icon: IconFileTypePdf,
      },
    ],
  },
  {
    id: "people",
    label: "Pessoas",
    items: [
      {
        value: "natalia-souza",
        label: "Natália Souza",
        context: "social media",
        kind: "Pessoa",
        avatar: "person",
      },
    ],
  },
]

const commands: MentionItem[] = [
  {
    value: "briefing",
    label: "briefing",
    context: "Começa um briefing de campanha",
    icon: IconClipboardList,
  },
  {
    value: "plano",
    label: "plano",
    context: "Pede um plano antes de executar",
    icon: IconListCheck,
  },
  {
    value: "resumo-da-semana",
    label: "resumo da semana",
    context: "Os números dos últimos 7 dias",
    icon: IconCalendarTime,
  },
]

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()

/* A busca é do app, numa API; aqui ela filtra a lista local pelo que vem depois do @. */
function search(query: string): MentionGroup[] {
  if (!query) return []
  return everything.map((group) => ({
    ...group,
    items: group.items.filter((item) =>
      plain(item.label).includes(plain(query)),
    ),
  }))
}

export default function MentionMenuDemo() {
  const [frame, setFrame] = useState<HTMLFormElement | null>(null)
  const [editor, setEditor] = useState<TextEditorAdapter>()
  const [query, setQuery] = useState("")
  const connect = useCallback((field: HTMLTextAreaElement | null) => {
    setEditor(field ? textFieldAdapter(field) : undefined)
  }, [])

  return (
    <div className="w-full max-w-2xl pt-56">
      <MentionMenu
        groups={search(query)}
        commands={commands}
        editor={editor}
        anchor={frame}
        onQueryChange={setQuery}
      >
        <Composer
          ref={setFrame}
          editorRef={connect}
          label="Mensagem para Mídia paga"
          placeholder="Peça algo à Mídia paga. Use @ para citar campanhas e posts"
        />
      </MentionMenu>
    </div>
  )
}
