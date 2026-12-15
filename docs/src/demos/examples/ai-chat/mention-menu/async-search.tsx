import { IconFileTypePdf, IconSpeakerphone } from "@tabler/icons-react"
import {
  type TextEditorAdapter,
  textFieldAdapter,
} from "@ui-sdk/react/trigger-menu"
import { useCallback, useRef, useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import {
  type MentionGroup,
  MentionMenu,
  type MentionSearchStatus,
} from "@/components/ui/ai-chat/mention-menu"

const index: MentionGroup[] = [
  {
    id: "campanhas",
    label: "Campanhas",
    items: [
      {
        value: "verao-2027",
        label: "Verão 2027",
        context: "ativa · R$ 900/dia",
        kind: "Campanha",
        icon: IconSpeakerphone,
        status: "success",
      },
      {
        value: "liquida-janeiro",
        label: "Liquida de janeiro",
        context: "começa em 2 jan",
        kind: "Campanha",
        icon: IconSpeakerphone,
        status: "info",
      },
    ],
  },
  {
    id: "arquivos",
    label: "Arquivos da marca",
    items: [
      {
        value: "briefing-verao",
        label: "briefing-verao-2027.pdf",
        context: "1,8 MB",
        kind: "Arquivo",
        icon: IconFileTypePdf,
      },
    ],
  },
]

/* Faz as vezes da API: responde em 700 ms e falha até alguém tentar de novo. */
const searchApi = (query: string, online: boolean) =>
  new Promise<MentionGroup[]>((resolve, reject) =>
    window.setTimeout(() => {
      if (!online) return reject(new Error("offline"))
      const needle = query.toLowerCase()
      resolve(
        index.map((group) => ({
          ...group,
          items: group.items.filter((item) =>
            item.label.toLowerCase().includes(needle),
          ),
        })),
      )
    }, 700),
  )

export default function MentionMenuAsyncSearch() {
  const [frame, setFrame] = useState<HTMLFormElement | null>(null)
  const [editor, setEditor] = useState<TextEditorAdapter>()
  const [groups, setGroups] = useState<MentionGroup[]>([])
  const [status, setStatus] = useState<MentionSearchStatus>("idle")
  const latest = useRef({ query: "", call: 0, online: false })

  const connect = useCallback((field: HTMLTextAreaElement | null) => {
    setEditor(field ? textFieldAdapter(field) : undefined)
  }, [])

  const search = (query: string) => {
    const call = latest.current.call + 1
    latest.current = { ...latest.current, query, call }
    setStatus(query ? "loading" : "idle")
    if (!query) return setGroups([])
    searchApi(query, latest.current.online).then(
      (found) => {
        if (call !== latest.current.call) return
        setGroups(found)
        setStatus("idle")
      },
      () => {
        if (call === latest.current.call) setStatus("error")
      },
    )
  }

  const retry = () => {
    latest.current.online = true
    search(latest.current.query)
  }

  return (
    <div className="w-full max-w-xl pt-40">
      <MentionMenu
        groups={groups}
        status={status}
        hint="Digite para buscar campanhas e arquivos"
        editor={editor}
        anchor={frame}
        onQueryChange={search}
        onRetry={retry}
      >
        <Composer
          ref={setFrame}
          editorRef={connect}
          shortcut={null}
          label="Mensagem para Mídia paga"
          placeholder="Cite uma campanha com @"
        />
      </MentionMenu>
    </div>
  )
}
