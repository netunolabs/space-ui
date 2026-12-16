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
    id: "campaigns",
    label: "Campaigns",
    items: [
      {
        value: "summer-2027",
        label: "Summer 2027",
        context: "active · $900/day",
        kind: "Campaign",
        icon: IconSpeakerphone,
        status: "success",
      },
      {
        value: "january-sale",
        label: "January sale",
        context: "starts Jan 2",
        kind: "Campaign",
        icon: IconSpeakerphone,
        status: "info",
      },
    ],
  },
  {
    id: "files",
    label: "Brand files",
    items: [
      {
        value: "summer-briefing",
        label: "summer-briefing-2027.pdf",
        context: "1.8 MB",
        kind: "File",
        icon: IconFileTypePdf,
      },
    ],
  },
]

/* Stands in for the API: answers in 700 ms and fails until someone tries again. */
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
        hint="Type to search campaigns and files"
        editor={editor}
        anchor={frame}
        onQueryChange={search}
        onRetry={retry}
      >
        <Composer
          ref={setFrame}
          editorRef={connect}
          shortcut={null}
          label="Message to Paid media"
          placeholder="Mention a campaign with @"
        />
      </MentionMenu>
    </div>
  )
}
