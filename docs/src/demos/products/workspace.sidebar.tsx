import { IconPencil, IconSearch } from "@tabler/icons-react"
import type { MouseEvent } from "react"

import {
  Sidebar,
  SidebarAction,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarTitle,
} from "@/components/ui/app/sidebar"
import { ConversationMark } from "./workspace.avatars"
import { type Conversation, nameOf } from "./workspace.data"

type ConversationSidebarProps = {
  conversations: Conversation[]
  currentId: string
  onOpen: (id: string) => void
  onSearch: () => void
  onCreate: () => void
  className?: string
}

export function ConversationSidebar({
  conversations,
  currentId,
  onOpen,
  onSearch,
  onCreate,
  className,
}: ConversationSidebarProps) {
  const row = (conversation: Conversation) => {
    const { id, unread = 0 } = conversation
    return (
      <SidebarItem
        key={id}
        href={`#${id}`}
        icon={<ConversationMark conversation={conversation} />}
        label={nameOf(conversation)}
        current={id === currentId}
        unread={unread > 0}
        unreadLabel={`${unread} unread`}
        onClick={(event: MouseEvent) => {
          event.preventDefault()
          onOpen(id)
        }}
      />
    )
  }
  const favorites = conversations.filter((one) => one.favorite)
  const others = conversations.filter((one) => !one.favorite)
  return (
    <Sidebar variant="page" className={className}>
      <SidebarHeader>
        <SidebarTitle>Conversations</SidebarTitle>
      </SidebarHeader>
      <SidebarContent>
        <SidebarAction
          icon={<IconSearch />}
          label="Search"
          shortcut="mod+k"
          onClick={onSearch}
        />
        <SidebarAction
          icon={<IconPencil />}
          label="New conversation"
          onClick={onCreate}
        />
        {favorites.length > 0 && (
          <SidebarGroup label="Favorites" collapsible>
            {favorites.map(row)}
          </SidebarGroup>
        )}
        <SidebarGroup label="Conversations" collapsible>
          {others.map(row)}
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
