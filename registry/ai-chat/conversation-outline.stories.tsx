import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import {
  expect,
  fireEvent,
  fn,
  screen,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import { Button } from "@/components/ui/button"
import { Toaster } from "@/components/ui/toast"

import { AgentMessage } from "./agent-message"
import { ConversationColumn } from "./conversation-column"
import {
  ConversationOutline,
  type ConversationOutlineProps,
  type OutlineItem,
} from "./conversation-outline"
import { UserMessage } from "./user-message"

const TURNS = [
  {
    id: "turn-1",
    request: "Write 3 captions for the Holiday Kit post",
    reply: "Here are the 3 caption options, from shortest to longest.",
  },
  {
    id: "turn-2",
    request: "Now a shorter version",
    reply: "“Gift ready, no rush. Link in bio.”",
  },
  {
    id: "turn-3",
    request: "Schedule it for Friday at 18:00",
    reply:
      "Scheduled for Fri, Dec 11, 18:00, on the Lumi Cosmetics Instagram. I'll let you know when it goes out.",
  },
  {
    id: "turn-4",
    request: "Reply to everyone who asked about delivery time",
    reply: "I left 7 replies ready for you to approve.",
  },
]

const ITEMS: OutlineItem[] = TURNS.map((turn) => ({
  id: turn.id,
  request: turn.request,
  replyId: `${turn.id}-reply`,
  reply: turn.reply,
}))

const onNavigate = fn()

type PaneProps = Partial<ConversationOutlineProps> & {
  width: number
  height: number
  turns?: typeof TURNS
  label: string
  listClassName?: string
}

/* The real column with `listClassName="pb-40"`: leaves room for the last request to rise to 16 px from the top. */
function Pane({
  width,
  height,
  turns = TURNS,
  label,
  listClassName = "pb-40",
  ...props
}: PaneProps) {
  return (
    <section
      aria-label={label}
      className="relative flex max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border"
      style={{ width, height }}
    >
      <ConversationColumn
        label="Conversation with Community manager"
        initialScroll="top"
        listClassName={listClassName}
      >
        {turns.map((turn) => (
          <React.Fragment key={turn.id}>
            <UserMessage id={turn.id} text={turn.request} />
            <AgentMessage id={`${turn.id}-reply`} agentName="Community manager">
              <p>{turn.reply}</p>
            </AgentMessage>
          </React.Fragment>
        ))}
      </ConversationColumn>
      <ConversationOutline
        items={turns.map((turn) => ({
          id: turn.id,
          request: turn.request,
          replyId: `${turn.id}-reply`,
          reply: turn.reply,
        }))}
        onNavigate={onNavigate}
        {...props}
      />
    </section>
  )
}

const rail = () => screen.getByRole("button", { name: "Conversation outline" })
/* The rail only appears after the width of the area is measured. */
const railReady = () =>
  screen.findByRole("button", { name: "Conversation outline" })
const panel = () =>
  within(screen.getByRole("dialog", { name: "Conversation outline" }))
const ticks = () => Array.from(rail().children) as HTMLElement[]
const log = () => screen.getByRole("log")

/* Scrolls the conversation until the request is at the top, with no animation. */
function scrollTo(id: string) {
  const target = document.getElementById(id)
  log().scrollTop = target?.offsetTop ?? 0
}

const meta = {
  title: "AI Chat/Screen/Conversation outline",
  component: ConversationOutline,
  tags: ["autodocs"],
  args: { items: ITEMS },
} satisfies Meta<typeof ConversationOutline>

export default meta
type Story = StoryObj<typeof meta>

/* With fewer than 3 requests, or in an area under 896 px, the rail doesn't appear. */
export const Hidden: Story = {
  name: "Hidden (fewer than 3 requests or narrow screen)",
  render: () => (
    <div className="grid gap-4">
      <Pane label="Narrow" width={336} height={240} />
      <Pane
        label="Two requests"
        width={960}
        height={200}
        turns={TURNS.slice(0, 2)}
      />
    </div>
  ),
  play: async () => {
    for (const name of ["Narrow", "Two requests"]) {
      const pane = within(screen.getByRole("region", { name }))
      await expect(pane.getAllByRole("article").length).toBeGreaterThan(0)
      await expect(
        pane.queryByRole("button", { name: "Conversation outline" }),
      ).toBeNull()
    }
  },
}

/* One dash per request; the longest is the one in view and changes as the conversation scrolls. */
export const RailAtRest: Story = {
  name: "Rail at rest",
  render: () => <Pane label="Conversation" width={960} height={240} />,
  play: async () => {
    await railReady()
    await expect(rail()).toHaveAttribute("aria-expanded", "false")
    await expect(rail()).toHaveAttribute("data-slot", "conversation-outline")
    await expect(ticks()).toHaveLength(4)
    await waitFor(() => expect(ticks()[0]).toHaveAttribute("data-current"))
    scrollTo("turn-2")
    await waitFor(() => expect(ticks()[1]).toHaveAttribute("data-current"))
    await waitFor(() =>
      expect(ticks().map((tick) => tick.getBoundingClientRect().width)).toEqual(
        [12, 20, 12, 12],
      ),
    )
  },
}

/* Hover opens the list; on the keyboard, Enter opens it (focus alone doesn't open a ui-sdk popover) and Esc returns focus to the rail. */
export const OpenOnHover: Story = {
  name: "List open on hover",
  render: () => <Pane label="Conversation" width={960} height={240} />,
  play: async () => {
    await railReady()
    scrollTo("turn-2")
    await waitFor(() => expect(ticks()[1]).toHaveAttribute("data-current"))
    rail().focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(rail()).toHaveAttribute("aria-expanded", "true"))
    await waitFor(() =>
      expect(
        panel().getByRole("button", { name: "Your requests" }),
      ).toHaveFocus(),
    )
    await userEvent.tab()
    await userEvent.tab()
    const first = panel().getByRole("button", {
      name: "Write 3 captions for the Holiday Kit post",
    })
    await expect(first).toHaveFocus()
    await userEvent.keyboard("{ArrowDown}")
    await expect(
      panel().getByRole("button", { name: "Now a shorter version" }),
    ).toHaveFocus()
    await userEvent.keyboard("{ArrowUp}{ArrowUp}")
    await expect(
      panel().getByRole("button", {
        name: "Reply to everyone who asked about delivery time",
      }),
    ).toHaveFocus()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await expect(rail()).toHaveFocus()
    await expect(rail()).toHaveAttribute("aria-expanded", "false")
    rail().blur()
    await userEvent.hover(rail())
    await waitFor(() => expect(rail()).toHaveAttribute("aria-expanded", "true"))
    const requests = panel().getByRole("list", { name: "Your requests" })
    await expect(within(requests).getAllByRole("button")).toHaveLength(4)
    await userEvent.click(panel().getByRole("button", { name: "Replies" }))
    await expect(
      panel().getByRole("button", { name: "Replies" }),
    ).toHaveAttribute("aria-pressed", "true")
    await waitFor(() =>
      expect(
        panel().getByRole("button", { name: /^Scheduled for Fri/ }),
      ).toBeVisible(),
    )
    await userEvent.click(
      panel().getByRole("button", { name: "Your requests" }),
    )
    await expect(
      panel().getByRole("list", { name: "Your requests" }),
    ).toBeVisible()
    ;(document.activeElement as HTMLElement).blur()
  },
}

/* The request in view is marked in the list and on the rail, in both tabs. */
export const CurrentItem: Story = {
  name: "Current item",
  render: () => <Pane label="Conversation" width={960} height={240} />,
  play: async () => {
    await railReady()
    scrollTo("turn-3")
    await waitFor(() => expect(ticks()[2]).toHaveAttribute("data-current"))
    await userEvent.click(rail())
    const current = panel().getByRole("button", {
      name: "Schedule it for Friday at 18:00",
    })
    await expect(current).toHaveAttribute("aria-current", "true")
    await expect(
      panel()
        .getAllByRole("button")
        .filter((button) => button.hasAttribute("aria-current")),
    ).toHaveLength(1)
    await userEvent.click(panel().getByRole("button", { name: "Replies" }))
    await expect(
      panel().getByRole("button", { name: /^Scheduled for Fri/ }),
    ).toHaveAttribute("aria-current", "true")
    ;(document.activeElement as HTMLElement).blur()
  },
}

const landingGap = (target: HTMLElement) =>
  Math.abs(log().scrollTop - (target.offsetTop - 16))

/* Clicking takes the message to 16 px from the top, flashes it, closes the list and focuses it.
   The capture has the highlight paused at full color. */
export const JumpWithFlash: Story = {
  name: "Jump with highlight on the message",
  parameters: { shots: { settle: false } },
  render: () => <Pane label="Conversation" width={960} height={240} />,
  play: async () => {
    await userEvent.click(await railReady())
    await userEvent.click(
      panel().getByRole("button", { name: "Schedule it for Friday at 18:00" }),
    )
    const target = document.getElementById("turn-3") as HTMLElement
    await expect(onNavigate).toHaveBeenCalledWith("turn-3")
    await expect(target).toHaveClass("animate-flash", "rounded-lg")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() => expect(target).toHaveFocus())
    await waitFor(() => expect(landingGap(target)).toBeLessThan(2))
    await waitFor(() => expect(ticks()[2]).toHaveAttribute("data-current"))
    const flash = target
      .getAnimations()
      .find((a) => (a as CSSAnimation).animationName === "flash")
    await expect(flash).toBeDefined()
    flash?.pause()
    if (flash) flash.currentTime = 300
  },
}

const pause = () => new Promise((resolve) => window.setTimeout(resolve, 300))

/* Jumping to a short reply leaves the next request in view: the outline holds the picked item until the person scrolls. */
export const HoldAfterJump: Story = {
  name: "Jump holds the picked item until scrolling",
  render: () => (
    <Pane label="Conversation" width={960} height={240} defaultTab="replies" />
  ),
  play: async () => {
    await userEvent.click(await railReady())
    await userEvent.click(panel().getByRole("button", { name: /Gift ready/ }))
    const target = document.getElementById("turn-2-reply") as HTMLElement
    const next = document.getElementById("turn-3") as HTMLElement
    await waitFor(() => expect(landingGap(target)).toBeLessThan(2))
    await pause()
    await expect(next.getBoundingClientRect().bottom).toBeLessThan(
      log().getBoundingClientRect().bottom,
    )
    await expect(ticks()[1]).toHaveAttribute("data-current")
    fireEvent.wheel(log())
    log().scrollTop += 4
    await waitFor(() => expect(ticks()[2]).toHaveAttribute("data-current"))
    target.blur()
  },
}

/* With no gap below, the last request can't reach the top and the previous one stays in view: the outline marks the picked one. */
export const HoldLastRequest: Story = {
  name: "Jump to the last request",
  render: () => (
    <Pane label="Conversation" width={960} height={240} listClassName="" />
  ),
  play: async () => {
    await userEvent.click(await railReady())
    await userEvent.click(
      panel().getByRole("button", {
        name: "Reply to everyone who asked about delivery time",
      }),
    )
    const target = document.getElementById("turn-4") as HTMLElement
    await waitFor(() => expect(target).toHaveFocus())
    await pause()
    await expect(landingGap(target)).toBeGreaterThan(16)
    await expect(ticks()[3]).toHaveAttribute("data-current")
    fireEvent.keyDown(target, { key: "ArrowUp" })
    log().scrollTop -= 4
    await waitFor(() => expect(ticks()[3]).not.toHaveAttribute("data-current"))
    target.blur()
  },
}

const currentChange = fn()

/* A key, click or scroll outside the conversation, as in the composer, doesn't release the picked item. */
export const HoldOutsideGesture: Story = {
  name: "Gesture outside the conversation keeps the picked item",
  render: () => (
    <div className="grid gap-3">
      <Pane
        label="Conversation"
        width={960}
        height={240}
        defaultTab="replies"
        onCurrentChange={currentChange}
      />
      <textarea
        aria-label="Message"
        rows={2}
        defaultValue={"Line 1\nLine 2\nLine 3\nLine 4"}
        className="w-60 rounded-lg p-2 ring-1 ring-border"
      />
    </div>
  ),
  play: async () => {
    await userEvent.click(await railReady())
    await userEvent.click(panel().getByRole("button", { name: /Gift ready/ }))
    const target = document.getElementById("turn-2-reply") as HTMLElement
    await waitFor(() => expect(landingGap(target)).toBeLessThan(2))
    await pause()
    await expect(ticks()[1]).toHaveAttribute("data-current")
    currentChange.mockClear()
    const outside = screen.getByRole("textbox", { name: "Message" })
    fireEvent.pointerDown(outside)
    fireEvent.keyDown(outside, { key: "ArrowDown" })
    outside.scrollTop = 20
    fireEvent.scroll(outside)
    await expect(currentChange).not.toHaveBeenCalled()
    await expect(ticks()[1]).toHaveAttribute("data-current")
    fireEvent.wheel(log())
    log().scrollTop += 4
    await waitFor(() => expect(currentChange).toHaveBeenCalledWith("turn-3"))
    await waitFor(() => expect(ticks()[2]).toHaveAttribute("data-current"))
    target.blur()
  },
}

const pageChange = fn()

/* With no scroll area of its own, the page scrolls the conversation; the composer stays outside it. */
function PagePane() {
  return (
    <div data-motion="reduce" className="grid gap-3 p-4" style={{ width: 960 }}>
      <section aria-label="Conversation" className="relative text-sm">
        <div className="grid gap-4 pr-10" style={{ paddingBottom: "100vh" }}>
          {TURNS.map((turn) => (
            <React.Fragment key={turn.id}>
              <UserMessage id={turn.id} text={turn.request} />
              <AgentMessage
                id={`${turn.id}-reply`}
                agentName="Community manager"
              >
                <p>{turn.reply}</p>
              </AgentMessage>
            </React.Fragment>
          ))}
        </div>
        <ConversationOutline
          items={ITEMS}
          defaultTab="replies"
          onCurrentChange={pageChange}
        />
      </section>
      <textarea
        aria-label="Message"
        rows={2}
        className="sticky bottom-4 w-60 rounded-lg bg-background p-2 ring-1 ring-border"
      />
    </div>
  )
}

export const HoldOutsideGesturePage: Story = {
  name: "Gesture outside the conversation keeps the item while the page scrolls",
  parameters: { layout: "fullscreen" },
  render: () => <PagePane />,
  play: async () => {
    const page = document.scrollingElement as HTMLElement
    await userEvent.click(await railReady())
    await userEvent.click(panel().getByRole("button", { name: /Gift ready/ }))
    const target = document.getElementById("turn-2-reply") as HTMLElement
    await waitFor(() =>
      expect(Math.abs(target.getBoundingClientRect().top - 16)).toBeLessThan(2),
    )
    await pause()
    await expect(ticks()[1]).toHaveAttribute("data-current")
    pageChange.mockClear()
    const composer = screen.getByRole("textbox", { name: "Message" })
    fireEvent.pointerDown(composer)
    fireEvent.keyDown(composer, { key: "ArrowDown" })
    page.scrollTop += 4
    await pause()
    await expect(pageChange).not.toHaveBeenCalled()
    await expect(ticks()[1]).toHaveAttribute("data-current")
    fireEvent.wheel(target)
    page.scrollTop += 4
    await waitFor(() => expect(pageChange).toHaveBeenCalledWith("turn-3"))
    await waitFor(() => expect(ticks()[2]).toHaveAttribute("data-current"))
    target.blur()
    page.scrollTop = 0
  },
}

export const BodyKeyReleasesPage: Story = {
  name: "Key with focus on the body releases the item while the page scrolls",
  parameters: { layout: "fullscreen" },
  render: () => <PagePane />,
  play: async () => {
    const page = document.scrollingElement as HTMLElement
    await userEvent.click(await railReady())
    await userEvent.click(panel().getByRole("button", { name: /Gift ready/ }))
    const target = document.getElementById("turn-2-reply") as HTMLElement
    await waitFor(() =>
      expect(Math.abs(target.getBoundingClientRect().top - 16)).toBeLessThan(2),
    )
    await pause()
    await expect(ticks()[1]).toHaveAttribute("data-current")
    pageChange.mockClear()
    fireEvent.keyDown(document.body, { key: "PageDown" })
    page.scrollTop += 4
    await waitFor(() => expect(pageChange).toHaveBeenCalledWith("turn-3"))
    await waitFor(() => expect(ticks()[2]).toHaveAttribute("data-current"))
    page.scrollTop = 0
  },
}

/* Controlled, the app marks another request without scrolling: the next change in view goes back to the request in view. */
function ControlledPane() {
  const [current, setCurrent] = React.useState("turn-1")
  return (
    <div className="grid justify-items-start gap-3">
      <Button onClick={() => setCurrent("turn-3")}>Mark the third</Button>
      <Pane
        label="Conversation"
        width={960}
        height={240}
        currentId={current}
        onCurrentChange={setCurrent}
      />
    </div>
  )
}

export const ControlledCurrent: Story = {
  name: "Controlled current item, changed by the app",
  render: () => <ControlledPane />,
  play: async () => {
    await railReady()
    await waitFor(() => expect(ticks()[0]).toHaveAttribute("data-current"))
    await userEvent.click(
      screen.getByRole("button", { name: "Mark the third" }),
    )
    await waitFor(() => expect(ticks()[2]).toHaveAttribute("data-current"))
    const view = log().getBoundingClientRect()
    const below = ["turn-2", "turn-3", "turn-4"]
      .map((id) => document.getElementById(id) as HTMLElement)
      .find((element) => element.getBoundingClientRect().top > view.bottom)
    if (!below) throw new Error("No request below the view")
    const step = below.getBoundingClientRect().top - view.bottom + 4
    const first = document.getElementById("turn-1") as HTMLElement
    await expect(first.getBoundingClientRect().bottom - step).toBeGreaterThan(
      view.top + 24,
    )
    log().scrollTop += step
    await waitFor(() => expect(ticks()[0]).toHaveAttribute("data-current"))
  },
}

/* With reduced motion, the jump is instant and the message doesn't flash: only focus marks where it landed. */
export const JumpReducedMotion: Story = {
  name: "Jump without highlight, with reduced motion",
  render: () => (
    <div data-motion="reduce">
      <Pane label="Conversation" width={960} height={240} />
    </div>
  ),
  play: async () => {
    await userEvent.click(await railReady())
    const tops: number[] = []
    const record = () => tops.push(log().scrollTop)
    log().addEventListener("scroll", record)
    await userEvent.click(
      panel().getByRole("button", { name: "Schedule it for Friday at 18:00" }),
    )
    const target = document.getElementById("turn-3") as HTMLElement
    await expect(landingGap(target)).toBeLessThan(2)
    await expect(target).not.toHaveClass("animate-flash")
    await expect(target.getAnimations()).toHaveLength(0)
    await waitFor(() => expect(target).toHaveFocus())
    log().removeEventListener("scroll", record)
    await expect(tops.length).toBeLessThanOrEqual(1)
    await expect(onNavigate).toHaveBeenCalledWith("turn-3")
  },
}

/* With focus in the conversation and the list open on hover, a click that doesn't move focus (voice control) still focuses the message. */
export const JumpWithoutFocus: Story = {
  name: "Jump with a click that doesn't move focus",
  render: () => <Pane label="Conversation" width={960} height={240} />,
  play: async () => {
    await railReady()
    log().focus()
    await userEvent.hover(rail())
    await waitFor(() => expect(rail()).toHaveAttribute("aria-expanded", "true"))
    const item = panel().getByRole("button", {
      name: "Schedule it for Friday at 18:00",
    })
    await expect(log()).toHaveFocus()
    item.click()
    const target = document.getElementById("turn-3") as HTMLElement
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await expect(target).toHaveFocus()
    target.blur()
    await expect(target).not.toHaveAttribute("tabindex")
    await userEvent.unhover(rail())
  },
}

function LatePane() {
  const [loaded, setLoaded] = React.useState(false)
  return (
    <div className="grid justify-items-start gap-3">
      <Pane
        label="Conversation"
        width={960}
        height={240}
        turns={loaded ? TURNS : []}
        items={ITEMS}
      />
      <Button variant="raised" size="compact" onClick={() => setLoaded(true)}>
        Load the conversation
      </Button>
    </div>
  )
}

/* The outline arrives before the messages: once they mount, the rail follows the scroll. The column sticks to the end, so the play insists. */
export const LateMessages: Story = {
  name: "Messages that mount later",
  render: () => <LatePane />,
  play: async () => {
    await railReady()
    await expect(document.getElementById("turn-1")).toBeNull()
    const load = screen.getByRole("button", { name: "Load the conversation" })
    await userEvent.click(load)
    load.blur()
    await waitFor(() =>
      expect(document.getElementById("turn-2")).not.toBeNull(),
    )
    await waitFor(() => {
      scrollTo("turn-2")
      expect(ticks()[1]).toHaveAttribute("data-current")
    })
  },
}

const countedFind = fn((id: string) => document.getElementById(id))

/* Streaming changes the DOM many times in a frame: the outline checks the messages once per frame, not on every change. */
export const StreamingBurst: Story = {
  name: "Burst of DOM changes",
  render: () => (
    <Pane
      label="Conversation"
      width={960}
      height={240}
      getMessage={countedFind}
    />
  ),
  play: async ({ canvasElement }) => {
    await railReady()
    const frame = () => new Promise((done) => requestAnimationFrame(done))
    await frame()
    countedFind.mockClear()
    const stream = document.createElement("p")
    canvasElement.append(stream)
    for (let token = 0; token < 20; token++) {
      stream.append(`token ${token} `)
      await Promise.resolve()
    }
    stream.remove()
    await frame()
    await frame()
    await expect(countedFind.mock.calls.length).toBeLessThanOrEqual(
      2 * ITEMS.length,
    )
  },
}

/* A message that left the conversation becomes a notice, and focus returns to the rail. */
export const NotFound: Story = {
  name: "Message not found",
  render: () => (
    <>
      <Pane
        label="Conversation"
        width={960}
        height={240}
        items={[
          { id: "turn-0", request: "Show the December calendar" },
          ...ITEMS,
        ]}
      />
      <Toaster />
    </>
  ),
  play: async () => {
    await userEvent.click(await railReady())
    await userEvent.click(
      panel().getByRole("button", { name: "Show the December calendar" }),
    )
    await expect(await screen.findByText("Message not found")).toBeVisible()
    await waitFor(() => expect(rail()).toHaveFocus())
    rail().blur()
  },
}
