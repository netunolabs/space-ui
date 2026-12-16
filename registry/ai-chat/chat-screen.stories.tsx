import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconBrain,
  IconBrandMeta,
  IconCalendarEvent,
  IconChartBar,
  IconLayoutSidebar,
  IconMessageCircle,
  IconPencil,
  IconPhoto,
} from "@tabler/icons-react"
import { createRef } from "react"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import { AgentHeader, type AgentProfile } from "./agent-header"
import { AgentMessage } from "./agent-message"
import { formatCurrency, formatPercent } from "./chat-format"
import { ChatScreen } from "./chat-screen"
import { Composer } from "./composer"
import { ConversationColumn } from "./conversation-column"
import {
  EmptyConversation,
  type EmptyConversationSuggestion,
} from "./empty-conversation"
import {
  SceneBanner,
  SceneComposer,
  ScenePanelMetrics,
  ScenePost,
  SceneReply,
  sceneComposer,
} from "./fixtures/chat-scene"
import { ScenePostCard } from "./fixtures/scene-post-card"
import { IconAction } from "./icon-action"
import { SidePanel } from "./side-panel"
import { UserMessage } from "./user-message"
import { WorkRow } from "./work-row"

const community: AgentProfile = {
  name: "Community manager",
  hue: "uranus",
  description:
    "I reply to comments and messages, write captions and build the post calendar for Lumi Cosmetics. Nothing goes out without your approval.",
}

const media: AgentProfile = { name: "Paid media", hue: "tide" }

const meta = {
  title: "AI Chat/Screen/Chat screen",
  component: ChatScreen,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  decorators: [
    (Story, { parameters }) => (
      <div
        className="max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl ring-1 ring-border"
        style={{ width: 800, height: 640, ...parameters.frame }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ChatScreen>

export default meta
type Story = StoryObj<typeof meta>

const label = "Message to the Community manager"
const placeholder = "Ask the Community manager for something…"

function CommunityComposer() {
  return (
    <SceneComposer
      label={label}
      placeholder={placeholder}
      agentName="Community manager"
    />
  )
}

function Banner() {
  return (
    <SceneBanner
      summary="Reply to 7 comments about delivery times"
      request="Reply to 7 comments about delivery times"
      detail="7 replies ready · Instagram @lumicosmetics"
    />
  )
}

const REPLY =
  "The comments ask two things: whether it arrives before the holidays and whether it comes gift-wrapped. The caption answers both:"

function CaptionTurn({ thought = true }: { thought?: boolean }) {
  return (
    <>
      <UserMessage text="Now write the caption for the holiday post. Use what people commented." />
      <WorkRow
        icon={IconMessageCircle}
        verb="Read"
        object="48 comments on yesterday's post"
      />
      {thought && <WorkRow icon={IconBrain} verb="Thought for 6 s" />}
      <SceneReply agentName="Community manager" text={REPLY}>
        <p>{REPLY}</p>
        <ScenePostCard onOpen={fn()} />
      </SceneReply>
    </>
  )
}

function FirstTurn() {
  return (
    <>
      <UserMessage text="How were the comments on yesterday's post?" />
      <AgentMessage agentName="Community manager">
        <p>
          Very positive: 41 compliments on the kit and 7 questions about
          delivery times. I left the 7 replies ready for you to approve.
        </p>
      </AgentMessage>
    </>
  )
}

const jumpName = /^Go to the latest message/
const bannerName = /^Approval needed/

function gapOf(log: HTMLElement) {
  return log.scrollHeight - log.scrollTop - log.clientHeight
}

/* ⌘/Ctrl L focuses the composer, Alt A the request and Alt End returns to the end; Tab goes from the top to the log and then the composer. */
export const WithMessages: Story = {
  name: "Conversation with messages",
  parameters: { frame: { height: 700 } },
  render: () => (
    <ChatScreen
      header={
        <AgentHeader
          agent={community}
          status="waiting"
          defaultTitle="Holiday captions"
          onNewConversation={fn()}
          onOpenHistory={fn()}
          defaultFavorite={false}
        />
      }
      banner={<Banner />}
      composer={<CommunityComposer />}
    >
      <ConversationColumn label="Conversation with Community manager">
        <FirstTurn />
        <CaptionTurn />
      </ConversationColumn>
    </ChatScreen>
  ),
  play: async ({ canvas, canvasElement }) => {
    const log = canvas.getByRole("log", {
      name: "Conversation with Community manager",
    })
    const composer = canvas.getByRole("textbox", { name: label })
    const toggle = canvas.getByRole("button", { name: bannerName })
    await waitFor(() => expect(gapOf(log)).toBeLessThanOrEqual(4))
    canvas.getByRole("button", { name: "More options" }).focus()
    await userEvent.tab()
    await expect(log).toHaveFocus()
    await userEvent.keyboard("{Control>}l{/Control}")
    await expect(composer).toHaveFocus()
    await userEvent.keyboard("{Alt>}a{/Alt}")
    await expect(toggle).toHaveFocus()
    log.scrollTop = 0
    await waitFor(() => expect(log.scrollTop).toBe(0))
    const jump = await canvas.findByRole("button", { name: jumpName })
    await userEvent.keyboard("{Alt>}{End}{/Alt}")
    await waitFor(() => expect(gapOf(log)).toBeLessThanOrEqual(4))
    await expect(log).toHaveFocus()
    await waitFor(() => expect(jump).not.toBeVisible())
    log.scrollTop = 0
    await waitFor(() => expect(jump).toBeVisible())
    canvas.getByRole("button", { name: "More actions" }).focus()
    await userEvent.tab()
    await expect(jump).toHaveFocus()
    await userEvent.tab()
    await expect(toggle).toHaveFocus()
    await userEvent.tab()
    await expect(
      canvas.getByRole("button", { name: "Show details" }),
    ).toHaveFocus()
    await userEvent.tab()
    await expect(composer).toHaveFocus()
    await userEvent.keyboard("{Alt>}{End}{/Alt}")
    await waitFor(() => expect(jump).not.toBeVisible())
    const fade = canvasElement.querySelector(
      '[data-slot="chat-screen-footer"] > [aria-hidden="true"]',
    )
    await expect(fade?.getBoundingClientRect().height).toBe(24)
    const list = canvasElement.querySelector('[data-slot="conversation-list"]')
    await expect(list?.getBoundingClientRect().width).toBeLessThanOrEqual(760)
    await userEvent.click(composer)
  },
}

function blurAll() {
  const active = document.activeElement
  if (active instanceof HTMLElement) active.blur()
}

/* With focus on the body, the only screen on the page answers ⌘/Ctrl L; the composer here doesn't register its own shortcut. */
export const PageShortcuts: Story = {
  name: "Shortcuts with focus on the body",
  args: { pageShortcuts: true },
  render: (args) => (
    <ChatScreen
      {...args}
      banner={<Banner />}
      composer={<Composer label={label} shortcut={null} />}
    >
      <ConversationColumn label="Conversation with Community manager">
        <FirstTurn />
      </ConversationColumn>
    </ChatScreen>
  ),
  play: async ({ canvas }) => {
    const composer = canvas.getByRole("textbox", { name: label })
    blurAll()
    await userEvent.keyboard("{Control>}l{/Control}")
    await expect(composer).toHaveFocus()
    blurAll()
    await userEvent.keyboard("{Alt>}a{/Alt}")
    await expect(canvas.getByRole("button", { name: bannerName })).toHaveFocus()
    blurAll()
  },
}

/* `pageShortcuts={false}` leaves the body's ⌘/Ctrl L to the browser; with focus inside the screen, the shortcuts still work. */
export const ScreenOnlyShortcuts: Story = {
  ...PageShortcuts,
  name: "Shortcuts only inside the screen",
  args: { pageShortcuts: false },
  play: async ({ canvas }) => {
    const composer = canvas.getByRole("textbox", { name: label })
    const toggle = canvas.getByRole("button", { name: bannerName })
    const log = canvas.getByRole("log")
    blurAll()
    const ctrlL = new KeyboardEvent("keydown", {
      key: "l",
      code: "KeyL",
      ctrlKey: true,
      bubbles: true,
      cancelable: true,
    })
    document.body.dispatchEvent(ctrlL)
    await expect(ctrlL.defaultPrevented).toBe(false)
    await expect(composer).not.toHaveFocus()
    await userEvent.keyboard("{Alt>}a{/Alt}")
    await expect(toggle).not.toHaveFocus()
    log.focus()
    await userEvent.keyboard("{Control>}l{/Control}")
    await expect(composer).toHaveFocus()
    await userEvent.keyboard("{Alt>}a{/Alt}")
    await expect(toggle).toHaveFocus()
    blurAll()
  },
}

/* Alt+A belongs to the screen: in a field outside it, such as a search, the key doesn't move focus to the request. */
export const ShortcutStaysInScreen: Story = {
  name: "Alt+A only inside the screen",
  render: () => (
    <div className="flex h-full flex-col">
      <input
        aria-label="Search the page"
        className="m-2 h-8 rounded-md bg-control px-2 shadow-control outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
      />
      <div className="min-h-0 flex-1">
        <ChatScreen
          banner={<Banner />}
          composer={<Composer label={label} shortcut={null} />}
        >
          <ConversationColumn label="Conversation with Community manager">
            <FirstTurn />
          </ConversationColumn>
        </ChatScreen>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const search = canvas.getByRole("textbox", { name: "Search the page" })
    const toggle = canvas.getByRole("button", { name: bannerName })
    await expect(toggle).toHaveAttribute("aria-keyshortcuts", "Alt+A")
    await userEvent.click(search)
    await userEvent.keyboard("{Alt>}a{/Alt}")
    await expect(search).toHaveFocus()
    await expect(toggle).not.toHaveFocus()
    await userEvent.click(canvas.getByRole("textbox", { name: label }))
    await userEvent.keyboard("{Alt>}a{/Alt}")
    await expect(toggle).toHaveFocus()
    blurAll()
  },
}

const SUGGESTIONS: EmptyConversationSuggestion[] = [
  {
    id: "caption",
    icon: IconPencil,
    title: "Caption for the holiday post",
    hint: "With what people commented",
    prompt:
      "Write the caption for the holiday post with what people commented.",
  },
  {
    id: "comments",
    icon: IconMessageCircle,
    title: "Reply to yesterday's comments",
    hint: "48 comments on the kit post",
    prompt: "Reply to yesterday's comments on the kit post.",
  },
  {
    id: "calendar",
    icon: IconCalendarEvent,
    title: "Calendar for the week",
    hint: "One post a day until the holidays",
    prompt:
      "Put together the calendar for the week, with one post a day until the holidays.",
  },
  {
    id: "report",
    icon: IconChartBar,
    title: "Instagram summary",
    hint: "Reach and the best performing posts",
    prompt: "Summarize the week on Instagram.",
  },
]

/* The empty conversation takes the place of the column; the composer stays put. */
export const Empty: Story = {
  name: "New conversation (empty)",
  parameters: { frame: { height: 560 } },
  render: () => (
    <ChatScreen
      header={
        <AgentHeader
          agent={community}
          title="New conversation"
          onNewConversation={fn()}
          onOpenHistory={fn()}
          defaultFavorite={false}
        />
      }
      composer={<CommunityComposer />}
    >
      <EmptyConversation
        name="Community manager"
        description="I reply to comments, write captions and put together the calendar."
        suggestions={SUGGESTIONS}
      />
    </ChatScreen>
  ),
  play: async ({ canvas }) => {
    const heading = canvas.getByRole("heading", { name: "Community manager" })
    await waitFor(() => expect(heading).toBeVisible())
    await expect(canvas.queryByRole("log")).toBeNull()
    await expect(canvas.getByRole("textbox", { name: label })).toBeVisible()
    const suggestions = SUGGESTIONS.map(({ title }) =>
      canvas.getByRole("button", { name: new RegExp(`^${title}`) }),
    )
    const tops = suggestions.map((b) => b.getBoundingClientRect().top)
    await expect(new Set(tops).size).toBe(2)
  },
}

const panelItems = [
  {
    value: "metrics",
    label: "Metrics",
    icon: IconChartBar,
    content: <ScenePanelMetrics />,
  },
  { value: "post", label: "Post", icon: IconPhoto, content: <ScenePost /> },
]

const panel = () => screen.queryByRole("complementary", { name: "Side panel" })
/* When closed, the panel has zero width and `inert`, out of the accessibility tree. */
const openPanel = () => (panel()?.closest("[inert]") ? null : panel())

const onPanelOpenChange = fn()

/* `panel` splits the area and the composer follows the column; the top button gets `aria-controls` with no prop on `AgentHeader`. */
export const WithPanel: Story = {
  name: "Side panel open",
  parameters: { frame: { width: 1040, height: 520 } },
  render: () => (
    <ChatScreen
      header={
        <AgentHeader
          agent={media}
          title="Holiday Kit"
          onNewConversation={fn()}
          onOpenHistory={fn()}
          onPanelOpenChange={onPanelOpenChange}
        />
      }
      panel={<SidePanel items={panelItems} />}
      panelLayout={{ defaultOpen: true, presentation: "inline" }}
      composer={
        <SceneComposer
          label="Message to Paid media"
          placeholder="Ask Paid media for something…"
          agentName="Paid media"
          platforms={["meta", "google"]}
        />
      }
    >
      <ConversationColumn label="Conversation with Paid media">
        <UserMessage text="How is the Holiday Kit campaign doing?" />
        <WorkRow
          icon={IconBrandMeta}
          verb="Checked"
          object="Meta Ads"
          statusText="· 3 campaigns"
        />
        <AgentMessage agentName="Paid media">
          <p>
            Better than last week: CTR went up to {formatPercent(2.4)} and cost
            per purchase fell {formatPercent(12)}, to {formatCurrency(18.4)}. I
            opened the numbers in the side panel.
          </p>
        </AgentMessage>
        <WorkRow
          icon={IconChartBar}
          verb="Holiday Kit metrics"
          statusText="· open in the panel"
          tone="live"
        />
      </ConversationColumn>
    </ChatScreen>
  ),
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole("button", { name: "Side panel" })
    await expect(toggle).toHaveAttribute("aria-pressed", "true")
    await expect(toggle).toHaveAttribute("aria-controls", openPanel()?.id)
    const main = canvas
      .getByRole("log")
      .closest('[data-slot="chat-screen-main"]')
    await waitFor(() =>
      expect(
        Math.abs(
          (openPanel()?.getBoundingClientRect().width ?? 0) -
            (main?.getBoundingClientRect().width ?? 0),
        ),
      ).toBeLessThanOrEqual(1),
    )
    await userEvent.click(toggle)
    await waitFor(() => expect(openPanel()).toBeNull())
    await expect(onPanelOpenChange).toHaveBeenLastCalledWith(false)
    await userEvent.click(toggle)
    await waitFor(() =>
      expect(
        within(openPanel() as HTMLElement).getByRole("region", {
          name: "Holiday Kit, last 7 days",
        }),
      ).toBeVisible(),
    )
    await expect(onPanelOpenChange).toHaveBeenLastCalledWith(true)
    toggle.blur()
  },
}

function SidebarToggle() {
  return (
    <IconAction
      label="Open menu"
      icon={IconLayoutSidebar}
      iconClassName="size-4.5 text-muted-foreground"
    />
  )
}

const mobileScreen = createRef<HTMLDivElement>()

/* Up to 767px: menu button at the top, actions in ⋯, 12px column edges and full-width bubbles. The caller's ref keeps the measure. */
export const Mobile: Story = {
  name: "Phone (up to 767px)",
  parameters: { frame: { width: 360, height: 780 } },
  render: () => (
    <ChatScreen
      ref={mobileScreen}
      header={
        <AgentHeader
          agent={community}
          leading={<SidebarToggle />}
          onNewConversation={fn()}
          onOpenHistory={fn()}
        />
      }
      composer={<CommunityComposer />}
    >
      <ConversationColumn label="Conversation with Community manager">
        <CaptionTurn />
      </ConversationColumn>
    </ChatScreen>
  ),
  play: async ({ canvas, canvasElement }) => {
    const root = canvasElement.querySelector('[data-slot="chat-screen"]')
    await expect(mobileScreen.current).toBe(root)
    await waitFor(() => expect(root).toHaveAttribute("data-mobile"))
    await waitFor(() =>
      expect(
        canvas.queryByRole("button", { name: "New conversation" }),
      ).toBeNull(),
    )
    const list = canvasElement.querySelector<HTMLElement>(
      '[data-slot="conversation-list"]',
    )
    await expect(getComputedStyle(list as HTMLElement).paddingLeft).toBe("12px")
    const bubble = canvas.getByText(/Now write the caption/).parentElement
    await expect(Math.round(bubble?.getBoundingClientRect().width ?? 0)).toBe(
      Math.round((list?.clientWidth ?? 0) - 24),
    )
    const bar = canvas
      .getByRole("button", { name: "Copy" })
      .closest('[data-slot="message-actions"]') as Element
    await waitFor(() => expect(getComputedStyle(bar).opacity).toBe("1"))
  },
}

/* At 360px, with the agent waiting: the name truncates, the label becomes just the dot and ⋯ stays at the top. */
export const MobileWaiting: Story = {
  name: "Phone with the agent waiting for you",
  parameters: { frame: { width: 360, height: 360 } },
  render: () => (
    <ChatScreen
      header={
        <AgentHeader
          agent={community}
          status="waiting"
          leading={<SidebarToggle />}
          onNewConversation={fn()}
          onOpenHistory={fn()}
          defaultFavorite={false}
        />
      }
      banner={<Banner />}
      composer={<CommunityComposer />}
    >
      <ConversationColumn label="Conversation with Community manager">
        <FirstTurn />
      </ConversationColumn>
    </ChatScreen>
  ),
  play: async ({ canvas, canvasElement }) => {
    const header = canvasElement.querySelector(
      '[data-slot="agent-header"]',
    ) as HTMLElement
    await waitFor(() => expect(header).toHaveAttribute("data-folded"))
    const more = canvas.getByRole("button", { name: "More options" })
    const box = header.getBoundingClientRect()
    const rect = more.getBoundingClientRect()
    await expect(rect.left).toBeGreaterThanOrEqual(box.left)
    await expect(rect.right).toBeLessThanOrEqual(box.right)
    await expect(
      canvas.getByRole("button", {
        name: "Community manager, waiting for you. See what this agent does",
      }),
    ).toBeVisible()
    await expect(canvas.getByText("Waiting for you")).not.toBeVisible()
    await userEvent.click(more)
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "New conversation" }),
    )
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    more.blur()
  },
}

/* Up to 416px tall, the screen tells the composer, which becomes a single line. It is a short desktop, hence `mobile={false}`. */
export const Compact: Story = {
  name: "Short area (compact composer)",
  parameters: { frame: { width: 660, height: 400 } },
  render: () => (
    <ChatScreen
      header={
        <AgentHeader
          agent={community}
          defaultTitle="Holiday captions"
          onNewConversation={fn()}
          onOpenHistory={fn()}
        />
      }
      composer={sceneComposer({
        label,
        placeholder,
        agentName: "Community manager",
      })}
      mobile={false}
    >
      <ConversationColumn label="Conversation with Community manager">
        <CaptionTurn thought={false} />
      </ConversationColumn>
    </ChatScreen>
  ),
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector('[data-slot="chat-screen"]')
    await waitFor(() => expect(root).toHaveAttribute("data-compact"))
    await expect(
      canvasElement.querySelector('[data-slot="composer"]'),
    ).toBeNull()
    const line = canvasElement.querySelector('[data-slot="compact-composer"]')
    await expect(line?.getBoundingClientRect().height).toBe(48)
  },
}
