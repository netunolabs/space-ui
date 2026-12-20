import {
  IconKeyboard,
  IconLogout,
  IconPencil,
  IconPlugConnected,
  IconPlus,
  IconSettings,
} from "@tabler/icons-react"

import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import { IconAction } from "@/components/ui/ai-chat/icon-action"
import { StatusDot } from "@/components/ui/ai-chat/status-dot"
import {
  AccountMenu,
  AccountMenuContent,
  AccountMenuHeader,
  AccountMenuTrigger,
} from "@/components/ui/app/account-menu"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
} from "@/components/ui/app/sidebar"
import { WorkspaceSwitcher } from "@/components/ui/app/workspace-switcher"
import { MenuItem, MenuSeparator } from "@/components/ui/menu"
import {
  account,
  agentNamed,
  agentsIn,
  type Conversation,
} from "./inspector.data"
import { stateOf, type useInspector } from "./inspector.state"

type InspectorSidebarProps = {
  inspector: ReturnType<typeof useInspector>
  /** After a choice: the drawer closes on it. */
  onNavigate: () => void
  className?: string
}

function Environments({ inspector }: Pick<InspectorSidebarProps, "inspector">) {
  const { environments, environmentId } = inspector
  const current = environments.find(({ id }) => id === environmentId)
  return (
    <WorkspaceSwitcher
      variant="ghost"
      items={environments}
      value={environmentId}
      onValueChange={inspector.switchTo}
      label="Switch environment"
      groupLabel="Environments"
      statusLabels={{ online: "Responding", offline: "Not responding" }}
      actions={
        <>
          <MenuItem>
            <IconPlugConnected aria-hidden="true" />
            Connect environment…
          </MenuItem>
          <MenuItem>
            <IconPencil aria-hidden="true" />
            Edit {current?.label}
          </MenuItem>
        </>
      }
    />
  )
}

function Account() {
  return (
    <AccountMenu>
      <AccountMenuTrigger variant="row" {...account} />
      <AccountMenuContent side="top" align="start" sideOffset={6}>
        <AccountMenuHeader {...account} />
        <MenuSeparator />
        <MenuItem>
          <IconSettings aria-hidden="true" />
          Settings
        </MenuItem>
        <MenuItem>
          <IconKeyboard aria-hidden="true" />
          Keyboard shortcuts
        </MenuItem>
        <MenuSeparator />
        <MenuItem>
          <IconLogout aria-hidden="true" />
          Sign out
        </MenuItem>
      </AccountMenuContent>
    </AccountMenu>
  )
}

const isRunning = ({ turns }: Conversation) =>
  turns.some((turn) => stateOf(turn) === "running")

export function InspectorSidebar({
  inspector,
  onNavigate,
  className,
}: InspectorSidebarProps) {
  const { environmentId, online, conversations, open, agent } = inspector
  const startWith = (id: string) => {
    inspector.startWith(id)
    onNavigate()
  }
  return (
    <Sidebar aria-label="Inspector" className={className}>
      {/* 48px, the height of the chat's header beside it. */}
      <SidebarHeader className="h-12">
        <Environments inspector={inspector} />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup
          label="Agents"
          emptyLabel="They show up when the environment responds."
        >
          {online &&
            agentsIn(environmentId).map(({ id, name, hue }) => (
              <SidebarItem
                key={id}
                icon={<AgentAvatar hue={hue} size={16} />}
                label={name}
                current={!open && id === agent.id}
                onClick={() => startWith(id)}
              />
            ))}
        </SidebarGroup>
        <SidebarGroup
          label="Conversations"
          emptyLabel="No conversations yet"
          action={
            online && (
              <IconAction
                label="New conversation"
                icon={IconPlus}
                size="xs"
                onClick={() => startWith(agent.id)}
              />
            )
          }
        >
          {conversations.map((conversation) => (
            <SidebarItem
              key={conversation.id}
              icon={
                <AgentAvatar
                  hue={agentNamed(conversation.agentId).hue}
                  size={16}
                />
              }
              label={conversation.title}
              current={conversation === open}
              end={
                isRunning(conversation) && (
                  <>
                    <StatusDot pulse className="block" />
                    <span className="sr-only">running</span>
                  </>
                )
              }
              onClick={() => {
                inspector.show(conversation)
                onNavigate()
              }}
            />
          ))}
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <Account />
      </SidebarFooter>
    </Sidebar>
  )
}
