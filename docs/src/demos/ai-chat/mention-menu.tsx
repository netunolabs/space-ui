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
  `${formatCurrency(amount, { cents: false })}/day`

const everything: MentionGroup[] = [
  {
    id: "agents",
    label: "Agents",
    items: [
      {
        value: "topic-research",
        label: "Topic research",
        context: "working",
        kind: "Agent",
        avatar: "agent",
        hue: "saturn",
      },
    ],
  },
  {
    id: "campaigns",
    label: "Campaigns",
    items: [
      {
        value: "holiday-2026",
        label: "Holiday 2026",
        context: `active · ${daily(1200)}`,
        kind: "Campaign",
        icon: IconSpeakerphone,
        status: "success",
      },
      {
        value: "holiday-kit-remarketing",
        label: "Holiday Kit: remarketing",
        context: `paused · ${daily(300)}`,
        kind: "Campaign",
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
        value: "holiday-kit-carousel",
        label: "Holiday Kit carousel",
        context: formatDay("2026-12-03"),
        kind: "Post",
        image: "/scenery/natural-arch.jpg",
      },
      {
        value: "holiday-kit-reels",
        label: "Reels: opening the Holiday Kit",
        context: formatDay("2026-12-05"),
        kind: "Post",
        image: "/scenery/twilight.jpg",
      },
    ],
  },
  {
    id: "files",
    label: "Brand files",
    items: [
      {
        value: "holiday-moodboard",
        label: "holiday-moodboard.pdf",
        context: formatBytes(2_516_582),
        kind: "File",
        icon: IconFileTypePdf,
      },
    ],
  },
  {
    id: "people",
    label: "People",
    items: [
      {
        value: "nicholas-souza",
        label: "Nicholas Souza",
        context: "social media",
        kind: "Person",
        avatar: "person",
      },
    ],
  },
]

const commands: MentionItem[] = [
  {
    value: "briefing",
    label: "briefing",
    context: "Starts a campaign briefing",
    icon: IconClipboardList,
  },
  {
    value: "plan",
    label: "plan",
    context: "Asks for a plan before acting",
    icon: IconListCheck,
  },
  {
    value: "weekly-summary",
    label: "weekly summary",
    context: "The numbers for the last 7 days",
    icon: IconCalendarTime,
  },
]

const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()

/* The search belongs to the app, in an API; here it filters the local list by what comes after the @. */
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
          label="Message to Paid media"
          placeholder="Ask Paid media for something. Use @ to mention campaigns and posts"
        />
      </MentionMenu>
    </div>
  )
}
