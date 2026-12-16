import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconBrandMeta,
  IconChartBar,
  IconChevronDown,
  IconFileText,
  IconPlugConnected,
  IconRefresh,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import { AgentAvatar, type AgentHue } from "./agent-avatar"
import {
  AgentHeader,
  type AgentProfile,
  type AgentStatus,
} from "./agent-header"
import { AgentMessage } from "./agent-message"
import { formatCurrency, formatPercent } from "./chat-format"
import { ChatScreen } from "./chat-screen"
import { ChatTime } from "./chat-time"
import { ConversationColumn } from "./conversation-column"
import {
  ConversationError,
  ConversationErrorAction,
} from "./conversation-error"
import { SceneBanner, SceneLineComposer } from "./fixtures/chat-scene"
import {
  ANCHOR_OFFSET,
  CONVERSATION_ANCHOR,
  NewMessagesDivider,
} from "./new-messages-divider"
import {
  chatLanding,
  SidebarAgentItem,
  type SidebarAgentStatus,
} from "./sidebar-agent-item"
import { UserMessage } from "./user-message"
import { WorkRow } from "./work-row"
import { WorkingIndicator } from "./working-indicator"

const meta = {
  title: "AI Chat/Screen/Open the chat from the sidebar",
  component: SidebarAgentItem,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: {
    name: "Paid media",
    hue: "tide",
    status: "working",
    href: "/agents/media",
  },
  decorators: [
    (Story, { parameters }) => (
      <div
        className="max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl ring-1 ring-border"
        style={{ width: 512, height: 384, ...parameters.frame }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SidebarAgentItem>

export default meta
type Story = StoryObj<typeof meta>

type Agent = {
  id: string
  name: string
  hue: AgentHue
  status: SidebarAgentStatus
}

const agents: Agent[] = [
  {
    id: "community",
    name: "Community manager",
    hue: "uranus",
    status: "waiting",
  },
  { id: "media", name: "Paid media", hue: "tide", status: "working" },
  {
    id: "budget",
    name: "Budget control",
    hue: "nebula",
    status: "waiting",
  },
  { id: "idea", name: "Topic research", hue: "saturn", status: "unread" },
  { id: "editor", name: "Copy editor", hue: "aurora", status: "idle" },
  {
    id: "export",
    name: "Data export",
    hue: "mars",
    status: "failed",
  },
]

const summary: Record<
  SidebarAgentStatus,
  { dot: string; opens: string; after: string }
> = {
  waiting: {
    dot: "Amber: waiting for your approval",
    opens: "At the end, with the approval banner open",
    after: "The dot stays until you answer",
  },
  working: {
    dot: "Pulsing blue: working now",
    opens: "At the end, with “Working…” in view",
    after: "The dot stays while it works",
  },
  unread: {
    dot: "Green: has something new to see",
    opens: "At the “New” divider, 16px from the top",
    after: "The green dot goes away",
  },
  failed: {
    dot: "Red: failed and needs attention",
    opens: "At the error, with what to do to fix it",
    after: "The dot stays until you try again or dismiss it",
  },
  idle: {
    dot: "No dot: nothing new",
    opens: "At the end, at the last reply",
    after: "Still no dot",
  },
}

function Landing({ agent }: { agent: Agent }) {
  const { dot, opens, after } = summary[agent.status]
  const rows = [
    ["Dot", dot],
    ["The conversation opens", opens],
    ["After it opens", after],
    ["Focus", "Goes to the composer, not to the conversation"],
  ]
  return (
    <section
      aria-label="Where the conversation opens"
      aria-live="polite"
      className="grid min-w-0 flex-1 content-start gap-3 border-l px-4 py-3.5"
    >
      <div className="flex items-center gap-2 font-medium">
        <AgentAvatar hue={agent.hue} size={16} />
        {agent.name}
      </div>
      <dl className="grid gap-2">
        {rows.map(([term, text]) => (
          <div key={term}>
            <dt className="text-xs font-medium text-muted-foreground">
              {term}
            </dt>
            <dd className="leading-5">{text}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs text-muted-foreground">
        If you had scrolled up in this conversation during the session, it goes
        back to where you stopped.
      </p>
    </section>
  )
}

function RouterLink(props: React.ComponentProps<"a">) {
  return <a data-router-link="" {...props} />
}

/* The link opens the conversation; here the click only marks the agent and shows where it would open.
   `render` stands in for the router link and gets `href`. */
export const Current: Story = {
  name: "Current agent marked in the sidebar",
  parameters: { frame: { height: 340 } },
  render: function Render() {
    const [items, setItems] = React.useState(agents)
    const [currentId, setCurrentId] = React.useState("media")
    const [opened, setOpened] = React.useState(agents[1])
    const open = (agent: Agent) => {
      setCurrentId(agent.id)
      setOpened(agent)
      if (chatLanding(agent.status).clearsDot)
        setItems((list) =>
          list.map((item) =>
            item.id === agent.id ? { ...item, status: "idle" } : item,
          ),
        )
    }
    return (
      <div className="flex h-full text-sm">
        <nav
          aria-label="Agents"
          className="flex w-62 shrink-0 flex-col bg-sidebar px-2.5 py-1.5"
        >
          <div className="flex h-7 items-center gap-1.5 px-2 text-xs font-medium text-muted-foreground">
            <span className="flex w-4 justify-center pl-px">
              <IconChevronDown aria-hidden="true" className="size-3" />
            </span>
            Agents
          </div>
          <ul className="flex flex-col gap-px pt-px">
            {items.map((agent) => (
              <li key={agent.id}>
                <SidebarAgentItem
                  name={agent.name}
                  hue={agent.hue}
                  status={agent.status}
                  current={agent.id === currentId}
                  href={`/agents/${agent.id}`}
                  render={<RouterLink />}
                  onClick={(event) => {
                    event.preventDefault()
                    open(agent)
                  }}
                />
              </li>
            ))}
          </ul>
        </nav>
        <Landing agent={opened} />
      </div>
    )
  },
  play: async ({ canvas }) => {
    const nav = canvas.getByRole("navigation", { name: "Agents" })
    const link = (name: string) => within(nav).getByRole("link", { name })
    const landing = canvas.getByRole("region", {
      name: "Where the conversation opens",
    })
    await expect(within(nav).getAllByRole("link")).toHaveLength(6)
    await expect(link("Topic research")).toHaveAttribute("href", "/agents/idea")
    await expect(link("Topic research")).toHaveAttribute("data-router-link")
    await expect(link("Topic research")).toHaveAttribute(
      "data-slot",
      "sidebar-agent-item",
    )
    await expect(link("Paid media")).toHaveAttribute("aria-current", "page")
    await expect(link("Paid media")).toHaveAccessibleDescription("Working now")
    await expect(link("Copy editor")).toHaveAccessibleDescription("Nothing new")
    await expect(
      link("Copy editor").querySelector('[data-slot="status-dot"]'),
    ).toBeNull()
    const hoveredAt = performance.now()
    await userEvent.hover(link("Budget control"))
    const tip = await screen.findByRole("tooltip", {}, { timeout: 2000 })
    await expect(performance.now() - hoveredAt).toBeGreaterThanOrEqual(390)
    await waitFor(() => expect(tip).toBeVisible())
    await expect(tip).toHaveTextContent("Waiting for your approval")
    await expect(tip.getBoundingClientRect().left).toBeGreaterThanOrEqual(
      link("Budget control").getBoundingClientRect().right,
    )
    await userEvent.unhover(link("Budget control"))
    await userEvent.click(link("Budget control"))
    await expect(link("Budget control")).toHaveAttribute("aria-current", "page")
    await expect(link("Paid media")).not.toHaveAttribute("aria-current")
    await expect(
      link("Budget control").querySelector('[data-slot="status-dot"]'),
    ).toHaveAttribute("data-tone", "warning")
    await expect(landing).toHaveTextContent(
      "At the end, with the approval banner open",
    )
    await expect(chatLanding("unread").clearsDot).toBe(true)
    await expect(chatLanding("waiting").clearsDot).toBe(false)
    link("Data export").focus()
    await userEvent.keyboard("{Enter}")
    await expect(link("Data export")).toHaveAttribute("aria-current", "page")
    await expect(
      link("Data export").querySelector('[data-slot="status-dot"]'),
    ).toHaveAttribute("data-tone", "danger")
    await expect(landing).toHaveTextContent("The dot stays until you try")
    await expect(window.location.pathname).not.toContain("/agents/")
    await expect(chatLanding("failed", 320).initialScroll).toBe(320)
    await userEvent.click(link("Paid media"))
    await expect(landing).toHaveTextContent("Pulsing blue: working now")
    link("Paid media").blur()
    await userEvent.unhover(link("Paid media"))
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull())
  },
}

function Say({ who, children }: { who: string; children: React.ReactNode }) {
  return <AgentMessage agentName={who}>{children}</AgentMessage>
}

const headerStatus: Record<SidebarAgentStatus, AgentStatus> = {
  idle: "idle",
  unread: "idle",
  waiting: "waiting",
  working: "working",
  failed: "failed",
}

type ChatProps = {
  status: SidebarAgentStatus
  agent: Agent & AgentProfile
  title: string
  note: string
  placeholder: string
  banner?: (open: boolean) => React.ReactNode
  saved?: number
  children: React.ReactNode | ((resolve: () => void) => React.ReactNode)
}

const onScrollSettle = fn()

/* The conversation as the sidebar click opens it: placed by the dot's color, focus in the composer.
   The 512px frame is a narrowed desktop, so `mobile={false}`. */
function OpenedChat({
  status: initial,
  agent,
  title,
  note,
  placeholder,
  banner,
  saved,
  children,
}: ChatProps) {
  const landing = chatLanding(initial, saved)
  const [status, setStatus] = React.useState(initial)
  React.useEffect(() => {
    if (landing.clearsDot) setStatus("idle")
  }, [landing.clearsDot])
  const working = initial === "working"
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-11 shrink-0 items-center gap-3 border-b bg-sidebar px-2.5">
        <SidebarAgentItem
          name={agent.name}
          hue={agent.hue}
          status={status}
          current
          href={`/agents/${agent.id}`}
          onClick={(event) => event.preventDefault()}
          className="w-57 shrink-0"
        />
        <span className="min-w-0 truncate text-xs text-muted-foreground">
          {note}
        </span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col">
        <ChatScreen
          autoFocusComposer
          mobile={false}
          header={
            <AgentHeader
              agent={agent}
              status={headerStatus[initial]}
              title={title}
            />
          }
          banner={banner?.(landing.bannerOpen)}
          composer={
            <SceneLineComposer
              label={`Message to ${agent.name}`}
              placeholder={placeholder}
              working={working}
            />
          }
        >
          <ConversationColumn
            label={`Conversation with ${agent.name}`}
            initialScroll={landing.initialScroll}
            working={working}
            onScrollSettle={onScrollSettle}
          >
            {typeof children === "function"
              ? children(() => setStatus("idle"))
              : children}
          </ConversationColumn>
        </ChatScreen>
      </div>
    </div>
  )
}

async function opened(
  canvas: { getByRole: typeof screen.getByRole },
  name: string,
) {
  const composer = canvas.getByRole("textbox", {
    name: `Message to ${name}`,
  })
  await waitFor(() => expect(composer).toHaveFocus())
  const link = canvas.getByRole("link", { name })
  await expect(link).toHaveAttribute("aria-current", "page")
  const viewport = canvas.getByRole("log", {
    name: `Conversation with ${name}`,
  })
  const gap = () =>
    viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight
  return { link, viewport, gap }
}

function ApprovalBanner({ defaultOpen }: { defaultOpen: boolean }) {
  const raise = formatCurrency(400, { cents: false })
  return (
    <SceneBanner
      summary={`${raise}/day increase in the Holiday 2026 campaign`}
      request={`Approve the ${raise}/day increase in the Holiday 2026 campaign`}
      detail={`From ${formatCurrency(800)} to ${formatCurrency(1200)} a day on Meta Ads, starting today`}
      defaultOpen={defaultOpen}
    />
  )
}

const budget = {
  id: "budget",
  name: "Budget control",
  hue: "nebula",
  status: "waiting",
} satisfies Agent

/* Amber: at the end, with the request open above the composer; the dot stays until the answer. */
export const Waiting: Story = {
  name: "Amber: opens with the approval banner open",
  render: () => (
    <OpenedChat
      status="waiting"
      agent={budget}
      title="December budget"
      note="The dot stays until you answer"
      placeholder="Ask Budget control for something…"
      banner={(open) => <ApprovalBanner defaultOpen={open} />}
    >
      <Say who="Budget control">
        <p>
          With the cost per purchase at {formatCurrency(18.4)} in the last 7
          days, there's room to raise the Holiday 2026 campaign budget without
          losing efficiency.
        </p>
      </Say>
    </OpenedChat>
  ),
  play: async ({ canvas }) => {
    const { link, gap } = await opened(canvas, "Budget control")
    await waitFor(() => expect(gap()).toBeLessThanOrEqual(4))
    const toggle = canvas.getByRole("button", { name: /^Approval needed/ })
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
    await expect(canvas.getByRole("button", { name: "Approve" })).toBeVisible()
    await expect(link).toHaveAttribute("data-status", "waiting")
    await expect(link).toHaveAccessibleDescription("Waiting for your approval")
    await userEvent.click(toggle)
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    await expect(canvas.queryByRole("button", { name: "Approve" })).toBeNull()
    await expect(link).toHaveAttribute("data-status", "waiting")
    await userEvent.click(toggle)
    await expect(canvas.getByRole("button", { name: "Approve" })).toBeVisible()
    await userEvent.click(
      canvas.getByRole("textbox", { name: "Message to Budget control" }),
    )
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull())
  },
}

const media = {
  id: "media",
  name: "Paid media",
  hue: "tide",
  status: "working",
} satisfies Agent

/* Blue: at the end, with the working row in view; the dot pulses while it works. */
export const Working: Story = {
  name: "Blue: opens at the end with “Working…”",
  render: () => (
    <OpenedChat
      status="working"
      agent={media}
      title="Holiday Kit creatives"
      note="The dot pulses while it works"
      placeholder="Ask Paid media for something…"
    >
      <UserMessage text="Compare the Holiday Kit creatives and tell me which one to scale" />
      <WorkRow
        icon={IconBrandMeta}
        verb="Read"
        object="3 campaigns on Meta Ads"
      />
      <WorkRow
        icon={IconChartBar}
        verb={{ running: "Comparing", done: "Compared" }}
        object="6 creatives"
        status="running"
        duration={4}
      />
      <WorkingIndicator />
    </OpenedChat>
  ),
  play: async ({ canvas }) => {
    const { link, viewport, gap } = await opened(canvas, "Paid media")
    await waitFor(() => expect(gap()).toBeLessThanOrEqual(4))
    const row = canvas.getByText("Working…")
    await expect(row.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      viewport.getBoundingClientRect().bottom,
    )
    await expect(link).toHaveAttribute("data-status", "working")
    const dot = link.querySelector('[data-slot="status-dot"]')
    await expect(dot?.className.includes("animate-pulse")).toBe(true)
    await expect(
      canvas.getByRole("button", { name: /Paid media, working/ }),
    ).toBeInTheDocument()
  },
}

const topic = {
  id: "idea",
  name: "Topic research",
  hue: "saturn",
  status: "unread",
} satisfies Agent

/* Green: the "New" divider 16px from the top, and the dot goes away as soon as the conversation shows. */
export const Unread: Story = {
  name: "Green: opens at the “New” divider and the dot goes away",
  render: () => (
    <OpenedChat
      status="unread"
      agent={topic}
      title="Ideas of the week"
      note="The green dot goes away on open"
      placeholder="Ask Topic research for something…"
    >
      <Say who="Topic research">
        <p className="text-muted-foreground">
          Deal. I check searches and comments every day at 8:00 and bring you
          whatever comes up.
        </p>
      </Say>
      <ChatTime
        date="2026-12-09T18:40:00-03:00"
        format="relative"
        now={new Date("2026-12-10T14:40:00-03:00")}
        className="px-2"
      />
      <NewMessagesDivider anchor />
      <Say who="Topic research">
        <p>I found 5 ideas for this week:</p>
        <ol>
          <li>
            <b>Last-minute gift.</b> Searches for “holiday gift” rose{" "}
            {formatPercent(38)} this week.
          </li>
          <li>
            <b>Behind the scenes of the packaging.</b> Behind-the-scenes posts
            got 2.1 times more saves in November.
          </li>
          <li>
            <b>Summer routine.</b> Sunscreen and moisturizer go together in
            searches.
          </li>
          <li>
            <b>Secret Santa up to {formatCurrency(100, { cents: false })}.</b>{" "}
            The smaller kit fits the most searched price range.
          </li>
          <li>
            <b>Delivery time questions.</b> 7 of yesterday's 48 comments asked
            if it arrives before the 24th.
          </li>
        </ol>
      </Say>
    </OpenedChat>
  ),
  play: async ({ canvas }) => {
    onScrollSettle.mockClear()
    const { link, viewport } = await opened(canvas, "Topic research")
    const divider = canvas.getByRole("separator", { name: "New messages" })
    const offset = () =>
      divider.getBoundingClientRect().top - viewport.getBoundingClientRect().top
    await waitFor(() =>
      expect(Math.abs(offset() - ANCHOR_OFFSET)).toBeLessThanOrEqual(1),
    )
    await waitFor(() => expect(link).toHaveAttribute("data-status", "idle"))
    await expect(link.querySelector('[data-slot="status-dot"]')).toBeNull()
    await expect(link).toHaveAccessibleDescription("Nothing new")
    await new Promise((resolve) => window.setTimeout(resolve, 800))
    await expect(onScrollSettle).not.toHaveBeenCalled()
    await expect(Math.abs(offset() - ANCHOR_OFFSET)).toBeLessThanOrEqual(1)
  },
}

const dataExport = {
  id: "export",
  name: "Data export",
  hue: "mars",
  status: "failed",
} satisfies Agent

/* The two actions go in a fragment in `action`, on the same row; "Try again" clears the dot. */
function FailedChat() {
  return (
    <OpenedChat
      status="failed"
      agent={dataExport}
      title="November report"
      note="The dot stays until it's fixed"
      placeholder="Ask Data export for something…"
    >
      {(resolve) => (
        <>
          <UserMessage text="Export the October metrics to a spreadsheet" />
          <Say who="Data export">
            <p>
              Done: the October spreadsheet has a tab per campaign and the
              month's total on the first one, with spend, reach and purchases.
            </p>
          </Say>
          <UserMessage text="Export the November metrics to a spreadsheet" />
          <WorkRow
            icon={IconBrandMeta}
            verb="Read"
            object="3 campaigns on Meta Ads"
          />
          <ConversationError
            {...{ [CONVERSATION_ANCHOR]: "" }}
            severity="blocking"
            title="I couldn't read Google Ads: the access expired"
            description="The export stopped at Google Ads. What I already read from Meta Ads is saved."
            action={
              <>
                <ConversationErrorAction icon={IconPlugConnected}>
                  Reconnect Google Ads
                </ConversationErrorAction>
                <ConversationErrorAction icon={IconRefresh} onClick={resolve}>
                  Try again
                </ConversationErrorAction>
              </>
            }
          />
        </>
      )}
    </OpenedChat>
  )
}

/* Red: scrolls to the error, with the way out in view; reconnecting keeps the dot, which stays until a retry or a dismissal. */
export const Failed: Story = {
  name: "Red: opens at the error and the dot stays until it's fixed",
  render: () => <FailedChat />,
  play: async ({ canvas }) => {
    const { link, viewport } = await opened(canvas, "Data export")
    const error = canvas.getByText(/I couldn't read Google Ads/)
    const box = viewport.getBoundingClientRect()
    await waitFor(() => expect(viewport.scrollTop).toBeGreaterThan(0))
    await expect(
      canvas.getByText(/the October spreadsheet/).getBoundingClientRect().top,
    ).toBeLessThan(box.top)
    await expect(error.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      box.top,
    )
    const reconnect = canvas.getByRole("button", {
      name: "Reconnect Google Ads",
    })
    const retry = canvas.getByRole("button", { name: "Try again" })
    await expect(reconnect).toBeVisible()
    await expect(retry.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      box.bottom,
    )
    await expect(
      Math.abs(
        retry.getBoundingClientRect().top -
          reconnect.getBoundingClientRect().top,
      ),
    ).toBeLessThanOrEqual(1)
    await expect(link).toHaveAttribute("data-status", "failed")
    await expect(link).toHaveAccessibleDescription("Failed and needs attention")
    await expect(
      canvas.getByRole("button", { name: /Data export, failed/ }),
    ).toBeInTheDocument()
    await userEvent.click(reconnect)
    await expect(link).toHaveAttribute("data-status", "failed")
    reconnect.blur()
  },
}

/* "Try again" fixes it: the red dot leaves the sidebar. */
export const FailedRetry: Story = {
  name: "Red: trying again clears the dot",
  render: () => <FailedChat />,
  play: async ({ canvas }) => {
    const { link } = await opened(canvas, "Data export")
    await expect(link).toHaveAttribute("data-status", "failed")
    const retry = canvas.getByRole("button", { name: "Try again" })
    await userEvent.click(retry)
    await expect(link).toHaveAttribute("data-status", "idle")
    await expect(link.querySelector('[data-slot="status-dot"]')).toBeNull()
    await expect(link).toHaveAccessibleDescription("Nothing new")
    retry.blur()
  },
}

const copyEditor = {
  id: "editor",
  name: "Copy editor",
  hue: "aurora",
  status: "idle",
} satisfies Agent

function CopyEditorTurns() {
  return (
    <>
      <UserMessage text="Are there any mistakes in the holiday email text?" />
      <Say who="Copy editor">
        <p>
          Two: “gonna” in the subject line and a comma before “and” in the
          second paragraph. Already fixed.
        </p>
      </Say>
      <UserMessage text="Review the Holiday Kit carousel caption" />
      <WorkRow icon={IconFileText} verb="Reviewed" object="1 caption" />
      <Say who="Copy editor">
        <p>
          I changed “it's” to “its” and removed a repeated hashtag. The rest is
          fine.
        </p>
      </Say>
    </>
  )
}

/* No dot: at the end, at the last reply. */
export const Idle: Story = {
  name: "No dot: opens at the end",
  render: () => (
    <OpenedChat
      status="idle"
      agent={copyEditor}
      title="Carousel caption"
      note="Nothing new"
      placeholder="Ask Copy editor for something…"
    >
      <CopyEditorTurns />
    </OpenedChat>
  ),
  play: async ({ canvas }) => {
    const { link, gap } = await opened(canvas, "Copy editor")
    await waitFor(() => expect(gap()).toBeLessThanOrEqual(4))
    await expect(link).toHaveAttribute("data-status", "idle")
    await expect(link.querySelector('[data-slot="status-dot"]')).toBeNull()
    await expect(link).toHaveAccessibleDescription("Nothing new")
    await expect(
      canvas.getByText(/removed a repeated hashtag/).getBoundingClientRect()
        .bottom,
    ).toBeLessThanOrEqual(
      canvas.getByRole("log").getBoundingClientRect().bottom,
    )
  },
}

const SAVED_SCROLL = 80

/* Scrolled up in this session, the conversation goes back to where it stopped, whatever the color of the dot. */
export const SavedPosition: Story = {
  name: "Goes back to where you stopped",
  render: () => (
    <OpenedChat
      status="idle"
      agent={copyEditor}
      title="Carousel caption"
      note="Scrolled up earlier"
      placeholder="Ask Copy editor for something…"
      saved={SAVED_SCROLL}
    >
      <UserMessage text="Review the script for the behind-the-scenes Reel" />
      <Say who="Copy editor">
        <p>
          I cut two repeated sentences, changed “we was” to “we were” and moved
          the packaging shot to the opening, where it holds attention. The
          script came to 38 seconds.
        </p>
      </Say>
      <CopyEditorTurns />
    </OpenedChat>
  ),
  play: async ({ canvas }) => {
    await expect(chatLanding("unread", SAVED_SCROLL).initialScroll).toBe(
      SAVED_SCROLL,
    )
    const { viewport, gap } = await opened(canvas, "Copy editor")
    await expect(
      viewport.scrollHeight - viewport.clientHeight - SAVED_SCROLL,
    ).toBeGreaterThan(40)
    await waitFor(() =>
      expect(Math.abs(viewport.scrollTop - SAVED_SCROLL)).toBeLessThanOrEqual(
        1,
      ),
    )
    await new Promise((resolve) => window.setTimeout(resolve, 400))
    await expect(
      Math.abs(viewport.scrollTop - SAVED_SCROLL),
    ).toBeLessThanOrEqual(1)
    await expect(gap()).toBeGreaterThan(4)
  },
}
