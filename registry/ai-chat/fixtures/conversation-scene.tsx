import { IconLayoutSidebar } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import type { ApprovalStatus } from "../action-approval"
import { AgentHeader } from "../agent-header"
import { useChange } from "../chat-hooks"
import { ChatScreen } from "../chat-screen"
import { ConversationColumn } from "../conversation-column"
import { EmptyConversation } from "../empty-conversation"
import { IconAction } from "../icon-action"
import {
  chatLanding,
  SidebarAgentItem,
  type SidebarAgentStatus,
} from "../sidebar-agent-item"
import { SceneComposer } from "./chat-scene"
import {
  AGENTS,
  composerCopy,
  headerStatus,
  type SceneAgent,
} from "./conversation-data"
import {
  CaptionApproval,
  CaptionTurn,
  type TimelineEntry,
} from "./conversation-turn"

const HOME = "community"
const RESOLVE_MS = 400

type AgentSidebarProps = {
  agents: SceneAgent[]
  currentId: string
  onSelect: (id: string) => void
  className?: string
  onKeyDown?: React.KeyboardEventHandler<HTMLElement>
}

/* The links open the conversation without leaving the page: a click only changes the agent on screen. */
function AgentSidebar({
  agents,
  currentId,
  onSelect,
  className,
  onKeyDown,
}: AgentSidebarProps) {
  return (
    <nav
      aria-label="Agents"
      onKeyDown={onKeyDown}
      className={cn(
        "flex w-62 shrink-0 flex-col border-r bg-sidebar px-2.5 py-1.5 text-sm",
        className,
      )}
    >
      <div className="flex h-7 items-center px-2 text-xs font-medium text-muted-foreground">
        Agents
      </div>
      <ul className="flex flex-col gap-px">
        {agents.map((agent) => (
          <li key={agent.id}>
            <SidebarAgentItem
              name={agent.name}
              hue={agent.hue}
              status={agent.status}
              current={agent.id === currentId}
              href={`/agents/${agent.id}`}
              onClick={(event) => {
                event.preventDefault()
                onSelect(agent.id)
              }}
            />
          </li>
        ))}
      </ul>
    </nav>
  )
}

/* The state the app would keep: the open agent, the sidebar dots, the request and what the person sent. */
function useConversation() {
  const [currentId, setCurrentId] = React.useState(HOME)
  const [statuses, setStatuses] = React.useState(() =>
    Object.fromEntries(AGENTS.map(({ id, status }) => [id, status])),
  )
  const [approval, setApproval] = React.useState<ApprovalStatus>("pending")
  const [timeline, setTimeline] = React.useState<TimelineEntry[]>([])
  const serial = React.useRef(0)
  const setStatus = (id: string, status: SidebarAgentStatus) =>
    setStatuses((all) => ({ ...all, [id]: status }))
  const select = (id: string) => {
    setCurrentId(id)
    if (chatLanding(statuses[id]).clearsDot) setStatus(id, "idle")
  }
  const send = (text: string) => {
    serial.current += 1
    const entry: TimelineEntry = {
      id: `message-${serial.current}`,
      kind: "message",
      text,
    }
    setTimeline((list) => [...list, entry])
  }
  const answer = (approved: boolean) => {
    setApproval("resolving")
    window.setTimeout(() => {
      setApproval(approved ? "approved" : "declined")
      setStatus(HOME, "idle")
      if (approved)
        setTimeline((list) => [...list, { id: "receipt", kind: "receipt" }])
    }, RESOLVE_MS)
  }
  const agents = AGENTS.map((agent) => ({
    ...agent,
    status: statuses[agent.id],
  }))
  return { agents, currentId, approval, timeline, select, send, answer }
}

type Conversation = ReturnType<typeof useConversation>

type ChatProps = {
  conversation: Conversation
  mobile: boolean
  leading?: React.ReactNode
}

/* Remounts for each agent: the conversation lands by the dot's color and focus goes to the composer. */
function AgentChat({ conversation, mobile, leading }: ChatProps) {
  const { agents, currentId, approval, timeline } = conversation
  const agent = agents.find(({ id }) => id === currentId) ?? agents[0]
  const [landing] = React.useState(() => chatLanding(agent.status))
  const home = agent.id === HOME
  const pending = home && (approval === "pending" || approval === "resolving")
  const copy = composerCopy(agent)
  const composer = React.useRef<HTMLDivElement>(null)
  /* The resolved banner leaves the screen with focus in it: the app returns focus to the composer, or it falls to the body. */
  useChange(pending, (waiting) => {
    if (!waiting && document.activeElement === document.body)
      composer.current?.querySelector("textarea")?.focus()
  })
  return (
    <ChatScreen
      autoFocusComposer
      mobile={mobile}
      header={
        <AgentHeader
          agent={agent}
          status={headerStatus[agent.status]}
          title={home ? "Holiday Kit captions" : "New conversation"}
          leading={leading}
          onNewConversation={() => {}}
          onOpenHistory={() => {}}
        />
      }
      banner={
        pending && (
          <CaptionApproval
            status={approval}
            defaultOpen={landing.bannerOpen}
            onAnswer={conversation.answer}
          />
        )
      }
      composer={
        <div ref={composer}>
          <SceneComposer
            {...copy}
            working={agent.status === "working"}
            onSend={home ? conversation.send : undefined}
          />
        </div>
      }
    >
      {home ? (
        <ConversationColumn
          label={`Conversation with ${agent.name}`}
          initialScroll={landing.initialScroll}
        >
          <CaptionTurn approval={approval} timeline={timeline} />
        </ConversationColumn>
      ) : (
        <EmptyConversation
          name={agent.name}
          hue={agent.hue}
          description={agent.description}
        />
      )}
    </ChatScreen>
  )
}

/* On mobile the sidebar becomes a drawer over the conversation: it opens on the current agent, and Esc or a choice closes it. */
function useDrawer() {
  const [open, setOpen] = React.useState(false)
  const id = React.useId()
  const toggle = React.useRef<HTMLButtonElement>(null)
  const panel = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    if (open)
      panel.current?.querySelector<HTMLElement>("[aria-current]")?.focus()
  }, [open])
  const close = () => {
    setOpen(false)
    toggle.current?.focus()
  }
  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key !== "Escape") return
    event.preventDefault()
    close()
  }
  const button = (
    <IconAction
      ref={toggle}
      label="Agents"
      icon={IconLayoutSidebar}
      aria-expanded={open}
      aria-controls={open ? id : undefined}
      onClick={() => setOpen(!open)}
      iconClassName="size-4.5 text-muted-foreground"
    />
  )
  return { open, id, panel, close, onKeyDown, button }
}

type ConversationSceneProps = {
  /** The mobile layout: the sidebar leaves the screen and opens from the button at the top. */
  mobile?: boolean
}

function ConversationScene({ mobile = false }: ConversationSceneProps) {
  const conversation = useConversation()
  const drawer = useDrawer()
  const choose = (id: string) => {
    conversation.select(id)
    if (drawer.open) drawer.close()
  }
  const nav = (
    <AgentSidebar
      agents={conversation.agents}
      currentId={conversation.currentId}
      onSelect={choose}
      onKeyDown={mobile ? drawer.onKeyDown : undefined}
    />
  )
  return (
    <div className="relative flex h-full min-h-0 w-full bg-background">
      {!mobile && nav}
      {mobile && drawer.open && (
        <div
          ref={drawer.panel}
          id={drawer.id}
          className="absolute inset-y-0 left-0 z-10 flex shadow-popover"
        >
          {nav}
        </div>
      )}
      <AgentChat
        key={conversation.currentId}
        conversation={conversation}
        mobile={mobile}
        leading={mobile ? drawer.button : undefined}
      />
    </div>
  )
}

export { ConversationScene }
