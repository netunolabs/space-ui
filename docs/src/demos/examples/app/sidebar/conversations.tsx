import { IconHash, IconMessagePlus, IconSearch } from "@tabler/icons-react"
import { useShortcut } from "@ui-sdk/react/shortcuts"
import { useState } from "react"

import {
  AgentAvatar,
  type AgentHue,
  agentHueStyle,
} from "@/components/ui/ai-chat/agent-avatar"
import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"
import {
  Sidebar,
  SidebarAction,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarTitle,
} from "@/components/ui/app/sidebar"

type Conversation = {
  id: string
  name: string
  kind: "channel" | "person" | "agent"
  hue: AgentHue
  unread: number
  favorite?: boolean
}

const start: Conversation[] = [
  {
    id: "launch",
    name: "Launch plan",
    kind: "channel",
    hue: "tide",
    unread: 0,
    favorite: true,
  },
  {
    id: "maya",
    name: "Maya Chen",
    kind: "person",
    hue: "nebula",
    unread: 0,
    favorite: true,
  },
  {
    id: "design",
    name: "Design review",
    kind: "channel",
    hue: "mars",
    unread: 3,
  },
  {
    id: "research",
    name: "Research agent",
    kind: "agent",
    hue: "uranus",
    unread: 0,
  },
  { id: "leo", name: "Leo Park", kind: "person", hue: "saturn", unread: 1 },
  {
    id: "weekly",
    name: "Weekly sync",
    kind: "channel",
    hue: "aurora",
    unread: 0,
  },
]

function ChannelTile({ hue }: { hue: AgentHue }) {
  return (
    <span
      style={agentHueStyle(hue)}
      className="grid size-4 place-items-center rounded-[4px] bg-[color-mix(in_oklab,var(--agent)_22%,var(--background))] text-[color-mix(in_oklab,var(--agent)_85%,var(--foreground))]"
    >
      <IconHash className="size-2.5" stroke={3} />
    </span>
  )
}

function Mark({ conversation }: { conversation: Conversation }) {
  const { kind, hue, name } = conversation
  if (kind === "channel") return <ChannelTile hue={hue} />
  if (kind === "agent") return <AgentAvatar hue={hue} size={16} />
  return <PersonAvatar name={name} hue={hue} size={16} />
}

export default function SidebarConversations() {
  const [conversations, setConversations] = useState(start)
  const [currentId, setCurrentId] = useState("research")
  const [status, setStatus] = useState("Pick a conversation.")
  const search = () => setStatus("Search opened.")
  useShortcut("mod+k", search, { description: "Search conversations" })

  const open = (chosen: Conversation) => {
    setCurrentId(chosen.id)
    setStatus(`${chosen.name} is open.`)
    setConversations((all) =>
      all.map((one) => (one.id === chosen.id ? { ...one, unread: 0 } : one)),
    )
  }

  const rows = (favorite: boolean) =>
    conversations
      .filter((one) => Boolean(one.favorite) === favorite)
      .map((one) => (
        <SidebarItem
          key={one.id}
          href={`#${one.id}`}
          icon={<Mark conversation={one} />}
          label={one.name}
          current={one.id === currentId}
          unread={one.unread > 0}
          unreadLabel={one.unread === 1 ? "1 unread" : `${one.unread} unread`}
          onClick={() => open(one)}
        />
      ))

  return (
    <div className="@container flex h-[400px] w-full max-w-xl overflow-hidden rounded-xl bg-background ring-1 ring-border">
      <Sidebar
        variant="page"
        className="@max-md:w-auto @max-md:flex-1 @max-md:border-e-0"
      >
        <SidebarHeader>
          <SidebarTitle>Conversations</SidebarTitle>
        </SidebarHeader>
        <SidebarContent>
          <SidebarAction
            label="Search"
            icon={<IconSearch />}
            onClick={search}
            shortcut="mod+k"
          />
          <SidebarAction
            label="New conversation"
            icon={<IconMessagePlus />}
            onClick={() => setStatus("A new conversation would start here.")}
          />
          <SidebarGroup label="Favorites" collapsible>
            {rows(true)}
          </SidebarGroup>
          <SidebarGroup label="Conversations" collapsible>
            {rows(false)}
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <p
        role="status"
        className="m-auto px-4 text-xs text-muted-foreground @max-md:sr-only"
      >
        {status}
      </p>
    </div>
  )
}
