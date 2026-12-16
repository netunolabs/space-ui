import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconBrandInstagram, IconSearch } from "@tabler/icons-react"
import * as React from "react"
import {
  expect,
  fireEvent,
  fn,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import { AgentMessage } from "./agent-message"
import { formatCompact, formatCurrency, formatPercent } from "./chat-format"
import { ChatProseTable } from "./chat-prose"
import { ChatScreen } from "./chat-screen"
import { ChatTime } from "./chat-time"
import {
  ConversationColumn,
  type ConversationColumnApi,
} from "./conversation-column"
import { SceneLineComposer } from "./fixtures/chat-scene"
import { withCoarsePointer, withHover } from "./fixtures/css-state"
import { ANCHOR_OFFSET, NewMessagesDivider } from "./new-messages-divider"
import { UserMessage } from "./user-message"
import { WorkRow } from "./work-row"
import { WorkingIndicator } from "./working-indicator"

const meta = {
  title: "AI Chat/Screen/Conversation column",
  component: ConversationColumn,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: {
    label: "Conversation with Topic research",
    onPinnedChange: fn(),
    onScrollSettle: fn(),
    onLoadOlder: fn(),
  },
  decorators: [
    (Story, { parameters }) => (
      <div
        className="overflow-hidden rounded-xl ring-1 ring-border"
        style={{ width: 336, height: 250, ...parameters.frame }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ConversationColumn>

export default meta
type Story = StoryObj<typeof meta>

const ask = "Bring me ideas for the holiday week"
const now = new Date("2026-12-10T14:40:00-03:00")
const yesterday = "2026-12-09T18:40:00-03:00"

function Say({ children }: { children: React.ReactNode }) {
  return <AgentMessage agentName="Topic research">{children}</AgentMessage>
}

function Pane({
  working = false,
  children,
}: {
  working?: boolean
  children: React.ReactNode
}) {
  return (
    <ChatScreen
      composer={
        <SceneLineComposer
          label="Message to Topic research"
          placeholder="Ask for something…"
          working={working}
        />
      }
    >
      {children}
    </ChatScreen>
  )
}

const topics = [
  {
    lead: "Last-minute gift.",
    text: `Searches for “holiday gift” went up ${formatPercent(38)} this week.`,
  },
  {
    lead: "Behind the scenes of the packaging.",
    text: "Behind-the-scenes posts had 2.1 times more saves in November.",
  },
  {
    lead: "Summer routine.",
    text: "Sunscreen and moisturizer show up together in 1 of every 4 skincare searches.",
  },
  {
    lead: `Secret Santa up to ${formatCurrency(100, { cents: false })}.`,
    text: "The smaller kit fits the most searched range.",
  },
]

const words = (text: string) => text.split(" ").length
const topicWords = topics.reduce((sum, { text }) => sum + words(text), 0)

/* The text arrives two words at a time, like a streaming reply. */
function useStream(total: number, running: boolean, every = 60) {
  const [shown, setShown] = React.useState(0)
  React.useEffect(() => {
    if (!running || shown >= total) return
    const id = window.setTimeout(() => setShown((n) => n + 2), every)
    return () => window.clearTimeout(id)
  }, [running, shown, total, every])
  return Math.min(shown, total)
}

function streamed(shown: number) {
  let left = shown
  const out: typeof topics = []
  for (const topic of topics) {
    if (left <= 0) break
    out.push({
      ...topic,
      text: topic.text.split(" ").slice(0, left).join(" "),
    })
    left -= words(topic.text)
  }
  return out
}

function gapOf(viewport: HTMLElement) {
  return viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight
}

const jumpName = /^Go to the latest message/

/* While it is within 4px of the end, each new word keeps the conversation at the end. */
export const Pinned: Story = {
  name: "Pinned to the end (follows new text)",
  render: function Render(args) {
    const shown = useStream(topicWords, true)
    return (
      <Pane working>
        <ConversationColumn {...args} working>
          <UserMessage text={ask} />
          <WorkRow
            icon={IconSearch}
            verb="Read"
            object="120 searches about holiday gifts"
          />
          <WorkRow
            icon={IconBrandInstagram}
            verb="Viewed"
            object="18 posts from similar brands"
          />
          <Say>
            <p>I picked 5 ideas, from strongest to weakest:</p>
            {shown > 0 && (
              <ol>
                {streamed(shown).map((topic) => (
                  <li key={topic.lead}>
                    <b>{topic.lead}</b> {topic.text}
                  </li>
                ))}
              </ol>
            )}
          </Say>
          <WorkingIndicator />
        </ConversationColumn>
      </Pane>
    )
  },
  play: async ({ args, canvas, canvasElement }) => {
    const viewport = canvas.getByRole("log", {
      name: "Conversation with Topic research",
    })
    await expect(viewport).toHaveAttribute("aria-live", "off")
    await expect(
      within(viewport).getByRole("heading", { name: "You said" }),
    ).toBeInTheDocument()
    const start = viewport.scrollHeight
    await waitFor(() =>
      expect(viewport.scrollHeight).toBeGreaterThan(start + 40),
    )
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    // The stream ticks every 60 ms: on the slow CI runner, the last sentence takes longer than 5 s.
    await waitFor(
      () =>
        expect(canvas.getByText(/fits the most searched range/)).toBeVisible(),
      { timeout: 10_000 },
    )
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await expect(
      canvasElement.querySelector('[data-slot="conversation-column"]'),
    ).toHaveAttribute("data-pinned")
    await expect(args.onPinnedChange).not.toHaveBeenCalledWith(false)
    await expect(canvas.queryByRole("button", { name: jumpName })).toBeNull()
  },
}

const reply =
  "I started with yesterday's searches: last-minute gifts are still rising and demand for kits up to a hundred dollars doubled."

/* Scrolling up lets go: new text does not pull the view and the button counts the new rows.
   Alt+End, like the button, goes back to the end and follows the text. */
export const Detached: Story = {
  name: "Detached (the person scrolled up)",
  render: function Render(args) {
    const [started, setStarted] = React.useState(false)
    const shown = useStream(words(reply), started, 150)
    return (
      <Pane working>
        <ConversationColumn
          {...args}
          working
          onPinnedChange={(pinned) => {
            args.onPinnedChange?.(pinned)
            if (!pinned) setStarted(true)
          }}
        >
          <ChatTime
            date={yesterday}
            format="relative"
            now={now}
            className="px-2"
          />
          <Say>
            <p>
              Behind-the-scenes ideas were the best of November: 3 of the 5
              posts with the most saves showed the packaging being put together.
            </p>
          </Say>
          <UserMessage text={ask} />
          <WorkRow
            icon={IconSearch}
            verb="Read"
            object="120 searches about holiday gifts"
          />
          {started && (
            <WorkRow
              icon={IconBrandInstagram}
              verb="Viewed"
              object="18 posts from similar brands"
            />
          )}
          {shown > 0 && (
            <Say>
              <p>{reply.split(" ").slice(0, shown).join(" ")}</p>
            </Say>
          )}
          <WorkingIndicator />
        </ConversationColumn>
      </Pane>
    )
  },
  play: async ({ args, canvas }) => {
    const viewport = canvas.getByRole("log")
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await expect(canvas.queryByRole("button", { name: jumpName })).toBeNull()
    viewport.scrollTo({ top: 0 })
    await waitFor(() => expect(args.onPinnedChange).toHaveBeenCalledWith(false))
    const jump = await canvas.findByRole("button", { name: jumpName })
    await waitFor(() => expect(jump).toBeVisible())
    await waitFor(
      () =>
        expect(jump).toHaveAccessibleName("Go to the latest message, 2 new"),
      { timeout: 5000 },
    )
    await expect(viewport.scrollTop).toBe(0)
    await expect(canvas.queryByText(/doubled\.$/)).toBeNull()
    await userEvent.keyboard("{Alt>}{End}{/Alt}")
    await waitFor(() => expect(canvas.getByText(/doubled\.$/)).toBeVisible(), {
      timeout: 5000,
    })
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await expect(viewport).toHaveFocus()
    await expect(args.onPinnedChange).toHaveBeenLastCalledWith(true)
    await expect(canvas.queryByRole("button", { name: jumpName })).toBeNull()
    viewport.scrollTo({ top: 0 })
    const again = await canvas.findByRole("button", {
      name: "Go to the latest message",
    })
    await waitFor(() => expect(again).toBeVisible())
    await userEvent.click(again)
    await waitFor(() => expect(gapOf(viewport)).toBeLessThan(1))
    await expect(viewport).toHaveFocus()
    await waitFor(() =>
      expect(canvas.queryByRole("button", { name: jumpName })).toBeNull(),
    )
    viewport.scrollTo({ top: 0 })
    await expect(
      await canvas.findByRole("button", {
        name: "Go to the latest message",
      }),
    ).toBeInTheDocument()
    viewport.blur()
  },
}

/* The thumb shows when the person scrolls and leaves 600ms later. Going back to the end with
   the button or Alt+End reports the stop; the app drops the position. */
export const Scrollbar: Story = {
  name: "Scrollbar visible only while scrolling",
  render: (args) => (
    <Pane>
      <ConversationColumn {...args}>
        <UserMessage text={ask} />
        <WorkRow
          icon={IconSearch}
          verb="Read"
          object="120 searches about gifts"
        />
        <Say>
          <p>
            I picked 5 ideas for the holiday week, from strongest to weakest.
          </p>
          <ol>
            {topics.slice(0, 3).map((topic) => (
              <li key={topic.lead}>
                <b>{topic.lead}</b> {topic.text}
              </li>
            ))}
          </ol>
        </Say>
      </ConversationColumn>
    </Pane>
  ),
  play: async ({ args, canvas }) => {
    const viewport = canvas.getByRole("log")
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await new Promise((resolve) => window.setTimeout(resolve, 800))
    await expect(viewport).not.toHaveAttribute("data-scrolling")
    await expect(args.onScrollSettle).not.toHaveBeenCalled()
    await userEvent.tab()
    await expect(viewport).toHaveFocus()
    const rest = getComputedStyle(viewport).scrollbarColor
    await expect(getComputedStyle(viewport).scrollbarWidth).toBe("thin")
    await expect(rest).toMatch(
      /^(transparent|rgba\(0, 0, 0, 0\)) (transparent|rgba\(0, 0, 0, 0\))$/,
    )
    fireEvent.wheel(viewport, { deltaY: -90 })
    viewport.scrollBy({ top: -90 })
    await waitFor(() => expect(viewport).toHaveAttribute("data-scrolling"))
    const scrolling = getComputedStyle(viewport).scrollbarColor
    await expect(scrolling).not.toBe(rest)
    await expect(scrolling).toMatch(/\/ 0\.2\)/)
    await withHover(viewport, () =>
      expect(getComputedStyle(viewport).scrollbarColor).toMatch(/\/ 0\.4\)/),
    )
    await waitFor(
      () => expect(viewport).not.toHaveAttribute("data-scrolling"),
      {
        timeout: 2000,
      },
    )
    await expect(getComputedStyle(viewport).scrollbarColor).toBe(rest)
    await expect(args.onScrollSettle).toHaveBeenLastCalledWith({
      scrollTop: viewport.scrollTop,
      pinned: false,
    })
    await userEvent.click(await canvas.findByRole("button", { name: jumpName }))
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await expect(viewport).not.toHaveAttribute("data-scrolling")
    await waitFor(
      () =>
        expect(args.onScrollSettle).toHaveBeenLastCalledWith({
          scrollTop: viewport.scrollTop,
          pinned: true,
        }),
      { timeout: 2000 },
    )
    fireEvent.wheel(viewport, { deltaY: -90 })
    viewport.scrollBy({ top: -90 })
    await waitFor(
      () =>
        expect(args.onScrollSettle).toHaveBeenLastCalledWith({
          scrollTop: viewport.scrollTop,
          pinned: false,
        }),
      { timeout: 2000 },
    )
    await userEvent.click(
      canvas.getByRole("textbox", {
        name: "Message to Topic research",
      }),
    )
    await userEvent.keyboard("{Alt>}{End}{/Alt}")
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await waitFor(
      () =>
        expect(args.onScrollSettle).toHaveBeenLastCalledWith({
          scrollTop: viewport.scrollTop,
          pinned: true,
        }),
      { timeout: 2000 },
    )
    await new Promise((resolve) => window.setTimeout(resolve, 800))
    await expect(args.onScrollSettle).toHaveBeenCalledTimes(4)
    viewport.blur()
  },
}

const settle = () => new Promise((resolve) => window.setTimeout(resolve, 300))

function PostsRow() {
  return (
    <WorkRow
      icon={IconBrandInstagram}
      verb="Viewed"
      object="18 posts from similar brands"
    >
      <ul className="grid gap-0.5 text-[0.8125rem] leading-5 text-muted-foreground">
        <li>@livelybeauty · kit with a bow, {formatCompact(4100)} likes</li>
        <li>@flowerhouse · behind the scenes, {formatCompact(2800)} saves</li>
        <li>@happyskin · secret Santa, {formatCompact(1900)} likes</li>
      </ul>
    </WorkRow>
  )
}

/* Opening or closing a row keeps its top still, even when pinned to the end. End in the log goes back to the end. */
export const ExpandedRow: Story = {
  name: "Expanded row holds its position",
  render: (args) => (
    <Pane>
      <ConversationColumn {...args}>
        <UserMessage text={ask} />
        <WorkRow
          icon={IconSearch}
          verb="Read"
          object="120 searches about gifts"
        />
        <PostsRow />
        <Say>
          <p>I picked 5 ideas for the holiday week.</p>
        </Say>
      </ConversationColumn>
    </Pane>
  ),
  play: async ({ canvas }) => {
    const viewport = canvas.getByRole("log")
    const row = canvas.getByRole("button", { name: /Viewed 18 posts/ })
    const top = () => row.getBoundingClientRect().top
    const before = top()
    await expect(row).toHaveAttribute("aria-expanded", "false")
    await userEvent.click(row)
    await expect(row).toHaveAttribute("aria-expanded", "true")
    await waitFor(() => expect(canvas.getByText(/@livelybeauty/)).toBeVisible())
    await settle()
    await expect(Math.abs(top() - before)).toBeLessThanOrEqual(1)
    await expect(gapOf(viewport)).toBeGreaterThan(4)
    await userEvent.click(row)
    await waitFor(() => expect(canvas.queryByText(/@livelybeauty/)).toBeNull())
    await expect(Math.abs(top() - before)).toBeLessThanOrEqual(1)
    row.focus()
    await userEvent.keyboard("{Enter}")
    await settle()
    await expect(Math.abs(top() - before)).toBeLessThanOrEqual(1)
    const jump = await canvas.findByRole("button", { name: jumpName })
    await waitFor(() => expect(jump).toBeVisible())
    viewport.focus()
    await userEvent.keyboard("{End}")
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await waitFor(() =>
      expect(canvas.queryByRole("button", { name: jumpName })).toBeNull(),
    )
    viewport.blur()
  },
}

function YesterdayPage() {
  return (
    <>
      <ChatTime date={yesterday} format="relative" now={now} className="px-2" />
      <Say>
        <p>
          Behind-the-scenes ideas were the best of November: 3 of the 5 posts
          with the most saves showed the packaging.
        </p>
      </Say>
    </>
  )
}

/* Loading shows in the reserved top row and yesterday's rows come in without moving the view.
   The next page never arrives: the screenshot shows the loading. */
export const LoadingOlder: Story = {
  name: "Loading older messages at the top",
  render: function Render(args) {
    const [loaded, setLoaded] = React.useState(false)
    const [loading, setLoading] = React.useState(false)
    const timer = React.useRef(0)
    React.useEffect(() => () => window.clearTimeout(timer.current), [])
    const load = () => {
      args.onLoadOlder?.()
      setLoading(true)
      if (loaded) return
      timer.current = window.setTimeout(() => {
        setLoaded(true)
        setLoading(false)
      }, 400)
    }
    return (
      <Pane>
        <ConversationColumn
          {...args}
          initialScroll="top"
          hasOlder
          loadingOlder={loading}
          onLoadOlder={load}
        >
          {loaded && <YesterdayPage />}
          <UserMessage text={ask} />
          <Say>
            <p>
              I picked 5 ideas for the holiday week, from strongest to weakest.
            </p>
            <ol>
              {topics.slice(0, 3).map((topic) => (
                <li key={topic.lead}>
                  <b>{topic.lead}</b> {topic.text}
                </li>
              ))}
            </ol>
          </Say>
        </ConversationColumn>
      </Pane>
    )
  },
  play: async ({ args, canvas, canvasElement }) => {
    const viewport = canvas.getByRole("log")
    const status = canvasElement.querySelector("[data-older]") as HTMLElement
    await waitFor(() =>
      expect(status).toHaveTextContent("Loading earlier messages"),
    )
    await expect(
      within(status).getByText("Loading earlier messages"),
    ).toHaveClass("sr-only")
    await expect(args.onLoadOlder).toHaveBeenCalledTimes(1)
    const today = canvas.getByText(ask)
    const offset = () =>
      today.getBoundingClientRect().top - viewport.getBoundingClientRect().top
    const before = offset()
    await waitFor(() =>
      expect(canvas.getByText(/were the best of November/)).toBeInTheDocument(),
    )
    await waitFor(() =>
      expect(Math.abs(offset() - before)).toBeLessThanOrEqual(1),
    )
    await expect(viewport.scrollTop).toBeGreaterThan(0)
    await waitFor(() => expect(args.onLoadOlder).toHaveBeenCalledTimes(2))
    viewport.scrollTo({ top: 0 })
    await waitFor(() => expect(viewport.scrollTop).toBe(0))
    await expect(status).toHaveTextContent("Loading earlier messages")
    await expect(canvas.getByText("yesterday, 18:40")).toBeVisible()
  },
}

/* The rows arrive after mount, as in a fetch: the column lands on the divider when the first
   one shows, without calling `onPinnedChange` or `onScrollSettle`. */
export const LateLanding: Story = {
  name: "First page arrives later (lands on the divider)",
  render: function Render(args) {
    const [arrived, setArrived] = React.useState(false)
    React.useEffect(() => {
      const id = window.setTimeout(() => setArrived(true), 200)
      return () => window.clearTimeout(id)
    }, [])
    return (
      <Pane>
        <ConversationColumn {...args} initialScroll="anchor">
          {arrived && <UserMessage text={ask} />}
          {arrived && <NewMessagesDivider anchor />}
          {arrived && (
            <Say>
              <p>I picked 5 ideas for the holiday week.</p>
              <ol>
                {topics.map((topic) => (
                  <li key={topic.lead}>
                    <b>{topic.lead}</b> {topic.text}
                  </li>
                ))}
              </ol>
            </Say>
          )}
        </ConversationColumn>
      </Pane>
    )
  },
  play: async ({ args, canvas }) => {
    const viewport = canvas.getByRole("log")
    const divider = await canvas.findByRole("separator", {
      name: "New messages",
    })
    const offset = () =>
      divider.getBoundingClientRect().top - viewport.getBoundingClientRect().top
    await waitFor(() =>
      expect(Math.abs(offset() - ANCHOR_OFFSET)).toBeLessThanOrEqual(1),
    )
    await expect(gapOf(viewport)).toBeGreaterThan(4)
    await new Promise((resolve) => window.setTimeout(resolve, 800))
    await expect(Math.abs(offset() - ANCHOR_OFFSET)).toBeLessThanOrEqual(1)
    await expect(args.onPinnedChange).not.toHaveBeenCalled()
    await expect(args.onScrollSettle).not.toHaveBeenCalled()
  },
}

function DayReplies() {
  return ["Monday", "Tuesday", "Wednesday"].map((day) => (
    <Say key={day}>
      <p>{day}: the ideas that performed best, from strongest to weakest.</p>
      <ol>
        {topics.map((topic) => (
          <li key={topic.lead}>
            <b>{topic.lead}</b> {topic.text}
          </li>
        ))}
      </ol>
    </Say>
  ))
}

function LongReply() {
  return (
    <>
      <UserMessage text={ask} />
      <DayReplies />
    </>
  )
}

const frames = () =>
  new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve)),
  )

/* With the top of the row above the view, opening and closing keeps its bottom edge still. */
export const ExpandedRowAbove: Story = {
  name: "Row cut off at the top holds its bottom edge",
  render: (args) => (
    <Pane>
      <ConversationColumn {...args} initialScroll="top">
        <UserMessage text={ask} />
        <PostsRow />
        <DayReplies />
      </ConversationColumn>
    </Pane>
  ),
  play: async ({ canvas }) => {
    const viewport = canvas.getByRole("log")
    const row = canvas.getByRole("button", { name: /Viewed 18 posts/ })
    const next = canvas.getByText(/^Monday:/)
    const viewTop = () => viewport.getBoundingClientRect().top
    viewport.scrollTop += row.getBoundingClientRect().top - viewTop() + 12
    await waitFor(() =>
      expect(row.getBoundingClientRect().top).toBeLessThan(viewTop()),
    )
    await frames()
    const before = next.getBoundingClientRect().top
    row.focus({ preventScroll: true })
    await userEvent.keyboard("{Enter}")
    await expect(row).toHaveAttribute("aria-expanded", "true")
    await waitFor(() =>
      expect(canvas.getByText(/@livelybeauty/)).toBeInTheDocument(),
    )
    await settle()
    await expect(
      Math.abs(next.getBoundingClientRect().top - before),
    ).toBeLessThanOrEqual(1)
    await expect(row.getBoundingClientRect().top).toBeLessThan(viewTop())
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(canvas.queryByText(/@livelybeauty/)).toBeNull())
    await settle()
    await expect(
      Math.abs(next.getBoundingClientRect().top - before),
    ).toBeLessThanOrEqual(1)
    row.blur()
  },
}

/* On touch, the scrollbar stays hidden even while scrolling. */
export const TouchScrollbar: Story = {
  name: "No scrollbar on touch",
  render: (args) => (
    <Pane>
      <ConversationColumn {...args}>
        <LongReply />
      </ConversationColumn>
    </Pane>
  ),
  play: async ({ canvas }) => {
    const viewport = canvas.getByRole("log")
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    fireEvent.touchStart(viewport)
    viewport.scrollBy({ top: -90 })
    await waitFor(() => expect(viewport).toHaveAttribute("data-scrolling"))
    await expect(getComputedStyle(viewport).scrollbarWidth).toBe("thin")
    await withCoarsePointer(() =>
      expect(getComputedStyle(viewport).scrollbarWidth).toBe("none"),
    )
  },
}

/* PageUp, PageDown and Home stay with the browser: the focused log does not hold them, and their scrolling lets go of the end. */
export const Keyboard: Story = {
  name: "Keyboard scrolls the log",
  render: (args) => (
    <Pane>
      <ConversationColumn {...args}>
        <LongReply />
      </ConversationColumn>
    </Pane>
  ),
  play: async ({ args, canvas }) => {
    const viewport = canvas.getByRole("log")
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await expect(viewport).toHaveAttribute("tabindex", "0")
    viewport.focus()
    for (const key of ["PageUp", "PageDown", "Home", "ArrowUp", " "])
      await expect(fireEvent.keyDown(viewport, { key })).toBe(true)
    await expect(
      fireEvent.keyDown(viewport, { key: "End", shiftKey: true }),
    ).toBe(true)
    viewport.scrollTo({ top: 0 })
    await waitFor(() => expect(args.onPinnedChange).toHaveBeenCalledWith(false))
    await expect(
      await canvas.findByRole("button", { name: jumpName }),
    ).toBeInTheDocument()
    await expect(fireEvent.keyDown(viewport, { key: "End" })).toBe(false)
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await waitFor(() =>
      expect(args.onPinnedChange).toHaveBeenLastCalledWith(true),
    )
    viewport.blur()
  },
}

const columnApi = React.createRef<ConversationColumnApi>()

/* `scrollToBottom({ focus: false })` goes back to the end without taking focus from the composer; without options, it focuses the log. */
export const ScrollWithoutFocus: Story = {
  name: "Back to the end without moving focus",
  render: (args) => (
    <Pane>
      <ConversationColumn {...args} apiRef={columnApi}>
        <LongReply />
      </ConversationColumn>
    </Pane>
  ),
  play: async ({ canvas }) => {
    const viewport = canvas.getByRole("log")
    const field = canvas.getByRole("textbox", {
      name: "Message to Topic research",
    })
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    viewport.scrollTo({ top: 0 })
    await canvas.findByRole("button", { name: jumpName })
    field.focus()
    columnApi.current?.scrollToBottom({ focus: false })
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await expect(field).toHaveFocus()
    viewport.scrollTo({ top: 0 })
    await canvas.findByRole("button", { name: jumpName })
    columnApi.current?.scrollToBottom()
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await expect(viewport).toHaveFocus()
    viewport.blur()
  },
}

/* It only asks for older ones within max(600px, 3 view heights) of the top: here the view is short and 600px applies. */
export const OlderLimit: Story = {
  name: "Threshold for asking for older ones",
  render: (args) => (
    <Pane>
      <ConversationColumn {...args} hasOlder>
        <LongReply />
      </ConversationColumn>
    </Pane>
  ),
  play: async ({ args, canvas }) => {
    const viewport = canvas.getByRole("log")
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    const limit = Math.max(600, viewport.clientHeight * 3)
    await expect(limit).toBe(600)
    await expect(viewport.scrollTop).toBeGreaterThan(limit + 40)
    viewport.scrollTo({ top: limit + 20 })
    await new Promise((resolve) => window.setTimeout(resolve, 300))
    await expect(args.onLoadOlder).not.toHaveBeenCalled()
    viewport.scrollTo({ top: limit - 20 })
    await waitFor(() => expect(args.onLoadOlder).toHaveBeenCalledTimes(1))
  },
}

const PAGE = 40

/* Grows directly in the DOM on each frame, like a reply arriving: it changes size before the app renders `loadingOlder`. */
function GrowingReply() {
  const ref = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    let frame = 0
    let height = 0
    const grow = () => {
      if (ref.current && height < 600)
        ref.current.style.height = `${++height}px`
      frame = requestAnimationFrame(grow)
    }
    frame = requestAnimationFrame(grow)
    return () => cancelAnimationFrame(frame)
  }, [])
  return <div ref={ref} />
}

type OlderPagesProps = React.ComponentProps<typeof ConversationColumn> & {
  trackLoading?: boolean
  growing?: boolean
}

function OlderPages({
  trackLoading = true,
  growing = false,
  onLoadOlder,
  ...args
}: OlderPagesProps) {
  const [pages, setPages] = React.useState(1)
  const [loading, setLoading] = React.useState(false)
  const timers = React.useRef<number[]>([])
  React.useEffect(
    () => () => {
      for (const timer of timers.current) window.clearTimeout(timer)
    },
    [],
  )
  const load = () => {
    onLoadOlder?.()
    setLoading(true)
    timers.current.push(
      window.setTimeout(() => {
        setPages((count) => count + 1)
        setLoading(false)
      }, 300),
    )
  }
  const first = PAGE * (3 - pages)
  return (
    <Pane>
      <ConversationColumn
        {...args}
        hasOlder={pages < 3}
        loadingOlder={trackLoading && loading}
        onLoadOlder={load}
      >
        {Array.from({ length: PAGE * pages }, (_, index) => (
          <p key={first + index} className="py-1">
            Day {first + index + 1}: replies to the Holiday Kit comments.
          </p>
        ))}
        {growing && <GrowingReply />}
      </ConversationColumn>
    </Pane>
  )
}

/* The page that arrives pushes the view away from the top: the column compensates before measuring and does not ask for another. */
export const OlderOnePage: Story = {
  name: "One older page at a time",
  render: (args) => <OlderPages {...args} />,
  play: async ({ args, canvas }) => {
    const viewport = canvas.getByRole("log")
    const limit = () => Math.max(600, viewport.clientHeight * 3)
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await expect(viewport.scrollTop).toBeGreaterThan(limit())
    await new Promise((resolve) => window.setTimeout(resolve, 300))
    await expect(args.onLoadOlder).not.toHaveBeenCalled()
    viewport.scrollTo({ top: 40 })
    await waitFor(() => expect(args.onLoadOlder).toHaveBeenCalledTimes(1))
    await waitFor(() => expect(canvas.getByText(/^Day 41:/)).toBeVisible())
    await new Promise((resolve) => window.setTimeout(resolve, 500))
    await expect(viewport.scrollTop).toBeGreaterThan(limit())
    await expect(args.onLoadOlder).toHaveBeenCalledTimes(1)
  },
}

async function playOlderWhileGrowing({
  args,
  canvas,
}: {
  args: { onLoadOlder?: () => void }
  canvas: ReturnType<typeof within>
}) {
  const viewport = canvas.getByRole("log")
  const limit = () => Math.max(600, viewport.clientHeight * 3)
  await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
  viewport.scrollTo({ top: 40 })
  await waitFor(() => expect(canvas.getByText(/^Day 41:/)).toBeVisible())
  await new Promise((resolve) => window.setTimeout(resolve, 500))
  await expect(args.onLoadOlder).toHaveBeenCalledTimes(1)
  await expect(canvas.queryByText(/^Day 1:/)).toBeNull()
  await expect(viewport.scrollTop).toBeGreaterThan(limit())
  viewport.scrollTo({ top: 40 })
  await waitFor(() => expect(args.onLoadOlder).toHaveBeenCalledTimes(2))
}

/* The reply below grows in the same frame as the scroll: the lock only releases when the page arrives, and the scroll asks for one. */
export const OlderWhileGrowing: Story = {
  name: "One older page with the reply growing",
  render: (args) => <OlderPages {...args} growing />,
  play: playOlderWhileGrowing,
}

/* Without `loadingOlder`, the lock releases when the page shows above the anchor. */
export const OlderWithoutLoading: Story = {
  name: "One older page without loadingOlder",
  render: (args) => <OlderPages {...args} growing trackLoading={false} />,
  play: playOlderWhileGrowing,
}

const narrowTable = {
  label: "Ideas of the week",
  head: ["Topics", "Reach", "CTR"],
  rows: [
    ["Last-minute gift", "48.2K", "2.4%"],
    ["Behind the scenes of the packaging", "31.7K", "1.9%"],
  ],
}

const wideTable = {
  label: "Performance by idea",
  head: [
    "Topics",
    "Format",
    "Reach",
    "Impressions",
    "Clicks",
    "CTR",
    "Saves",
    "Cost per purchase",
  ],
  rows: [
    [
      "Last-minute gift",
      "Carousel",
      "48.2K",
      "61.4K",
      "1,932",
      "2.4%",
      "1,320",
      "$18.40",
    ],
    [
      "Behind the scenes of the packaging",
      "Reels",
      "31.7K",
      "40.2K",
      "1,204",
      "1.9%",
      "2,870",
      "$22.10",
    ],
  ],
}

function BreakoutTable({ table }: { table: typeof narrowTable }) {
  return (
    <ChatProseTable wide label={table.label}>
      <thead>
        <tr>
          {table.head.map((head) => (
            <th key={head}>{head}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {table.rows.map((row) => (
          <tr key={row[0]}>
            {row.map((cell) => (
              <td key={cell}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </ChatProseTable>
  )
}

/* A table that fits aligns to the 760px column; one that does not grows centered up to
   min(1000px, view width − 2rem). */
export const Breakout: Story = {
  name: "Wide table leaves the column",
  parameters: { frame: { width: 960, height: 420 } },
  render: (args) => (
    <Pane>
      <ConversationColumn {...args} initialScroll="top">
        <Say>
          <p>The two strongest ideas of the week:</p>
          <BreakoutTable table={narrowTable} />
          <p>And the full performance of each one:</p>
          <BreakoutTable table={wideTable} />
        </Say>
      </ConversationColumn>
    </Pane>
  ),
  play: async ({ canvas, canvasElement }) => {
    const viewport = canvas.getByRole("log")
    const list = canvasElement.querySelector<HTMLElement>(
      '[data-slot="conversation-list"]',
    )
    const tables = canvasElement.querySelectorAll("table")
    const text = canvas.getByText("The two strongest ideas of the week:")
    if (!list || tables.length !== 2)
      throw new Error("the column did not render")
    const column = text.getBoundingClientRect()
    const area = viewport.getBoundingClientRect()
    const [narrow, wide] = [...tables].map((table) =>
      table.getBoundingClientRect(),
    )
    await expect(list.getBoundingClientRect().width).toBeLessThanOrEqual(760)
    await expect(narrow.width).toBeLessThan(column.width)
    await expect(Math.abs(narrow.left - column.left)).toBeLessThanOrEqual(1)
    await expect(wide.width).toBeGreaterThan(760)
    await expect(wide.width).toBeLessThanOrEqual(
      Math.min(1000, viewport.clientWidth - 32) + 1,
    )
    await expect(wide.left).toBeGreaterThanOrEqual(area.left + 15)
    await expect(
      Math.abs(wide.left + wide.width / 2 - (column.left + column.width / 2)),
    ).toBeLessThanOrEqual(1)
    await expect(canvasElement.querySelector("[data-overflow]")).toBeNull()
  },
}
