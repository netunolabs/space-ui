import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconAlertCircle,
  IconChartBar,
  IconEye,
  IconPlayerPlay,
  IconVolume,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, spyOn, userEvent, waitFor, within } from "storybook/test"

import { Button } from "@/components/ui/button"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

import { ShineIcon, ShineText } from "./activity-motion"
import { AgentAvatar } from "./agent-avatar"
import { useAnnouncer } from "./announcer"
import { formatCurrency, formatPercent } from "./chat-format"
import { Duration } from "./chat-time"
import { CopyAction } from "./icon-action"
import { IconBox } from "./icon-box"
import {
  type AgentStatus,
  type Announcement,
  AnnouncementBadge,
  AnnouncementLog,
  LiveAnnouncer,
  type LiveAnnouncerProps,
  type ReplyMode,
} from "./live-announcer"
import { firstSentence, readyAnnouncement } from "./live-announcer.text"
import { StatusDot, type StatusTone } from "./status-dot"
import { WorkingIndicator } from "./working-indicator"

const BUDGET = `${formatCurrency(400)} a day`
const REQUEST = `increase the Holiday Kit campaign budget by ${BUDGET}`
const APPLIED = `Applied the change. The Holiday Kit now spends ${formatCurrency(1200)} a day.`
const APPLIED_FULL = `${APPLIED.slice(0, -1)} as of today, 15:00. I'll track the cost per purchase until Sunday.`
const REFUSED = `All right, I left the budget alone. The Holiday Kit stays at ${formatCurrency(800)} a day.`
const LOST = "Orbit lost access to Meta Ads"

const meta = {
  title: "AI Chat/States/Screen reader announcements",
  component: LiveAnnouncer,
  tags: ["autodocs"],
  args: {
    agentName: "Paid media",
    status: "idle",
    onAnnounce: fn(),
    onLatestReply: fn(),
    onPendingRequest: fn(),
  },
} satisfies Meta<typeof LiveAnnouncer>

export default meta
type Story = StoryObj<typeof meta>

/* In place of the agent item in the sidebar. */
function AgentRow({ dot, pulse }: { dot?: StatusTone; pulse?: boolean }) {
  return (
    <div className="flex h-8 items-center gap-2 rounded-lg bg-surface-recessed px-2.5 text-sm">
      <AgentAvatar hue="tide" size={16} />
      <span className="flex-1">Paid media</span>
      {dot && <StatusDot tone={dot} pulse={pulse} className="mr-1" />}
    </div>
  )
}

/* In place of the approval request, which belongs to another batch. */
function Approval({ children }: { children?: React.ReactNode }) {
  return (
    <div className="grid gap-0.5 rounded-[14px] bg-surface-raised px-3 py-2 text-[13px] leading-[18px] ring-1 ring-border">
      <p className="flex items-center gap-1.5 font-medium text-status-warning-text">
        <StatusDot tone="warning" />
        Approval needed
      </p>
      <p>Increase the Holiday Kit budget by {BUDGET}</p>
      {children}
    </div>
  )
}

function Spoken({ last }: { last?: Announcement }) {
  return (
    <div className="grid gap-1.5 border-t border-border-subtle bg-surface-raised px-3 pt-2.5 pb-3">
      <p className="flex items-center gap-1.5 text-xs leading-4 text-muted-foreground">
        <IconVolume aria-hidden="true" stroke={1.75} className="size-3.5" />
        The screen reader says
        <AnnouncementBadge
          priority={last?.priority ?? "none"}
          className="ml-auto"
        />
      </p>
      <p data-slot="spoken" className="text-[13px] leading-[18px]">
        {last
          ? `“${last.text}”`
          : "Silence. The conversation text is never read while it arrives."}
      </p>
    </div>
  )
}

type CardProps = LiveAnnouncerProps & {
  screen: React.ReactNode
  dot?: StatusTone
  pulse?: boolean
}

/* Opens idle and moves to the story's state: only a change is announced, as in the conversation. */
function StateCard({
  status,
  screen,
  dot,
  pulse,
  onAnnounce,
  ...props
}: CardProps) {
  const [current, setCurrent] = React.useState<AgentStatus>("idle")
  const [last, setLast] = React.useState<Announcement>()
  React.useEffect(() => setCurrent(status), [status])
  return (
    <LiveAnnouncer
      {...props}
      status={current}
      onAnnounce={(announcement) => {
        onAnnounce?.(announcement)
        setLast(announcement)
      }}
      className="grid w-[330px] max-w-full overflow-hidden rounded-xl bg-background ring-1 ring-border"
    >
      <div className="grid min-h-[100px] content-start gap-2 p-3">
        <AgentRow dot={dot} pulse={pulse} />
        {screen}
      </div>
      <Spoken last={last} />
    </LiveAnnouncer>
  )
}

const region = (canvas: HTMLElement, priority: "polite" | "assertive") =>
  canvas.querySelector(`[data-slot=live-region][data-priority=${priority}]`)
    ?.textContent ?? ""

const spoken = (canvas: HTMLElement) =>
  canvas.querySelector("[data-slot=spoken]")?.textContent ?? ""

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const press = (target: Element, init: KeyboardEventInit) => {
  const event = new KeyboardEvent("keydown", {
    bubbles: true,
    cancelable: true,
    altKey: true,
    ...init,
  })
  target.dispatchEvent(event)
  return event
}

export const Idle: Story = {
  name: "Stopped",
  render: (args) => (
    <StateCard
      {...args}
      screen={
        <p className="px-0.5 text-sm leading-[22px] text-faint-foreground">
          Worked for <Duration seconds={88} />
        </p>
      }
    />
  ),
  play: async ({ args, canvasElement }) => {
    await wait(300)
    expect(args.onAnnounce).not.toHaveBeenCalled()
    expect(region(canvasElement, "polite")).toBe("")
    expect(region(canvasElement, "assertive")).toBe("")
    expect(spoken(canvasElement)).toContain("Silence")
    const inside = within(canvasElement).getByText(/Worked for/)
    expect(press(inside, { code: "KeyA", key: "å" }).defaultPrevented).toBe(
      false,
    )
    expect(press(inside, { code: "End", key: "End" }).defaultPrevented).toBe(
      false,
    )
    expect(args.onPendingRequest).not.toHaveBeenCalled()
    expect(args.onLatestReply).not.toHaveBeenCalled()
  },
}

const mainReply = fn()
const sideReply = fn()

/* Two conversations on the page and focus on the body: Alt+End acts on only one. */
export const TwoConversations: Story = {
  name: "Two conversations on the same page",
  render: (args) => (
    <div className="flex gap-4 text-sm">
      <LiveAnnouncer {...args} reply={APPLIED} onLatestReply={mainReply}>
        <p>Main conversation</p>
      </LiveAnnouncer>
      <LiveAnnouncer {...args} reply={REFUSED} onLatestReply={sideReply}>
        <p>Panel conversation</p>
      </LiveAnnouncer>
    </div>
  ),
  play: async () => {
    mainReply.mockClear()
    sideReply.mockClear()
    ;(document.activeElement as HTMLElement | null)?.blur()
    const event = press(document.body, { code: "End", key: "End" })
    expect(event.defaultPrevented).toBe(true)
    expect(mainReply.mock.calls.length + sideReply.mock.calls.length).toBe(1)
  },
}

export const Working: Story = {
  name: "Working (announced once)",
  args: { status: "working" },
  render: (args) => (
    <StateCard
      {...args}
      dot="info"
      pulse
      screen={
        <p className="px-0.5 text-sm leading-[22px]">
          <ShineText>Working…</ShineText>
        </p>
      }
    />
  ),
  play: async ({ args, canvasElement }) => {
    await waitFor(() =>
      expect(region(canvasElement, "polite")).toBe("Paid media is working."),
    )
    await wait(300)
    expect(args.onAnnounce).toHaveBeenCalledOnce()
    expect(args.onAnnounce).toHaveBeenCalledWith(
      expect.objectContaining({ priority: "polite" }),
    )
    expect(within(canvasElement).getByText("Waits its turn")).toBeVisible()
  },
}

export const StillWorking: Story = {
  name: "Still working (every 30 s)",
  args: { status: "working", stillWorkingInterval: 1000 },
  parameters: {
    docs: {
      description: { story: "Here the interval is 1 s; the default is 30 s." },
    },
  },
  render: (args) => (
    <StateCard
      {...args}
      dot="info"
      pulse
      screen={
        <p className="flex items-center gap-2 px-0.5 text-sm leading-[22px]">
          <ShineIcon icon={IconChartBar} />
          <ShineText>Checking Meta Ads</ShineText>
          <Duration seconds={34} className="text-faint-foreground" />
        </p>
      }
    />
  ),
  play: async ({ args, canvasElement }) => {
    await waitFor(
      () =>
        expect(region(canvasElement, "polite")).toBe(
          "Paid media is still working.",
        ),
      { timeout: 3000 },
    )
    expect(args.onAnnounce).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ text: "Paid media is working." }),
    )
    expect(spoken(canvasElement)).toBe("“Paid media is still working.”")
  },
}

const COST = `The cost fell ${formatPercent(2.4)} vs. last week.`

/* What the first sentence reads from each reply: the markdown marks and the headings stay out. */
const FIRST_SENTENCES = [
  [
    "I put together the 3 captions:\n\n1. **Warm:** The holidays are about care.",
    "I put together the 3 captions.",
  ],
  [`**Applied the change.** ${APPLIED.slice(20)}`, "Applied the change."],
  ["**Applied the change.**\n\nThe rest keeps running.", "Applied the change."],
  [
    "## Summary\n\nI paused the 2 most expensive ad sets. The rest keeps running.",
    "I paused the 2 most expensive ad sets.",
  ],
  ["Summary\n======\n\nI paused the 2 ad sets.", "I paused the 2 ad sets."],
  ["**Summary**\n\nI paused the 2 ad sets.", "I paused the 2 ad sets."],
  ["***\n\nI paused the 2 ad sets.", "I paused the 2 ad sets."],
  ["```js\nconst x = 1\n```\n\nI ran the code.", "I ran the code."],
  [`${COST} I kept it.`, COST],
  [
    "- I paused [ad set 2](https://example.com) and `meta_api`\n- I kept the rest",
    "I paused ad set 2 and meta_api.",
  ],
  ["The cost was 2 * 3 per click", "The cost was 2 * 3 per click."],
] as const

export const Ready: Story = {
  name: "Reply ready",
  args: { status: "done", reply: APPLIED, suggestions: 2 },
  render: (args) => (
    <StateCard
      {...args}
      dot="success"
      screen={<p className="px-0.5 text-sm leading-[22px]">{APPLIED}</p>}
    />
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(region(canvasElement, "polite")).toBe(
        "Reply ready: Applied the change. 2 suggestions.",
      ),
    )
    expect(region(canvasElement, "assertive")).toBe("")
    for (const [reply, said] of FIRST_SENTENCES)
      expect(firstSentence(reply)).toBe(said)
    expect(
      readyAnnouncement("My picks:\n\n1. **Warm**\n2. Direct", {
        mode: "full",
        suggestions: 1,
      }),
    ).toBe("Reply ready: My picks. Warm. Direct. 1 suggestion.")
    await waitFor(() => expect(region(canvasElement, "polite")).toBe(""), {
      timeout: 6500,
    })
  },
}

export const NeedsApproval: Story = {
  name: "Approval needed",
  args: { status: "waiting", request: REQUEST },
  render: (args) => <StateCard {...args} dot="warning" screen={<Approval />} />,
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(region(canvasElement, "assertive")).toBe(
        `Approval needed: ${REQUEST}.`,
      ),
    )
    expect(region(canvasElement, "polite")).toBe("")
    expect(within(canvasElement).getByText("Interrupts")).toBeVisible()
  },
}

export const Blocked: Story = {
  name: "Blocking error",
  args: {
    status: "error",
    error: `${LOST}. Reconnect the account to continue.`,
  },
  render: (args) => (
    <StateCard
      {...args}
      dot="danger"
      screen={
        <p className="flex items-center gap-2.5 px-0.5 text-sm leading-[22px]">
          <IconBox icon={IconAlertCircle} tone="danger" />
          Orbit lost access to Meta Ads
        </p>
      }
    />
  ),
  play: async ({ canvasElement }) => {
    await waitFor(() =>
      expect(region(canvasElement, "assertive")).toBe(
        `Error: ${LOST}. Reconnect the account to continue.`,
      ),
    )
    expect(within(canvasElement).getByText("Interrupts")).toBeVisible()
  },
}

/* Inside LiveAnnouncer, useCopy (and any useAnnouncer) speaks through the same region, without mounting another. */
export const SharedRegion: Story = {
  name: "Another component speaks through the same region",
  args: { status: "done", reply: APPLIED },
  render: (args) => (
    <StateCard
      {...args}
      dot="success"
      screen={
        <div className="grid justify-items-start gap-1 px-0.5 text-sm leading-[22px]">
          <p>{APPLIED}</p>
          <CopyAction
            size="xs"
            text={APPLIED}
            label="Copy reply"
            announcement="Reply copied"
            className="-ml-1"
          />
        </div>
      }
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await waitFor(() =>
      expect(region(canvasElement, "polite")).toBe(
        "Reply ready: Applied the change.",
      ),
    )
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    const copy = canvas.getByRole("button", { name: "Copy reply" })
    await userEvent.click(copy)
    expect(write).toHaveBeenCalledWith(APPLIED)
    await waitFor(() =>
      expect(region(canvasElement, "polite")).toBe("Reply copied."),
    )
    expect(spoken(canvasElement)).toBe("“Reply copied.”")
    expect(canvasElement.querySelector("[data-slot=copy-announcer]")).toBeNull()
    expect(canvas.queryByRole("status")).toBeNull()
    write.mockRestore()
    copy.blur()
    await userEvent.unhover(copy)
    await waitFor(
      () => expect(copy).toHaveAttribute("data-copy-state", "idle"),
      { timeout: 3000 },
    )
  },
}

/* In place of the conversation: the working indicator and a button that speaks through the same region. */
function IndicatorScreen() {
  const [visible, setVisible] = React.useState(true)
  const [turn, setTurn] = React.useState(1)
  const { announce } = useAnnouncer()
  return (
    <div className="grid gap-2 px-0.5 text-sm leading-[22px]">
      <WorkingIndicator
        visible={visible}
        announcement="Paid media is working"
        turnId={turn}
      />
      <div className="flex flex-wrap gap-1.5">
        <Button
          variant="outline"
          size="xs"
          aria-pressed={!visible}
          onClick={() => setVisible((shown) => !shown)}
        >
          Hide the indicator
        </Button>
        <Button variant="outline" size="xs" onClick={() => setTurn(turn + 1)}>
          Next turn
        </Button>
        <Button
          variant="outline"
          size="xs"
          onClick={() => announce("Draft saved")}
        >
          Save draft
        </Button>
      </div>
    </div>
  )
}

/* The indicator that hides clears its own sentence from the app's region, without waiting 5 s; what another component said later stays. */
export const IndicatorHidden: Story = {
  name: "The indicator hides and the region empties",
  render: (args) => (
    <StateCard {...args} dot="info" screen={<IndicatorScreen />} />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const said = "Paid media is working."
    await waitFor(() => expect(region(canvasElement, "polite")).toBe(said))
    const toggle = canvas.getByRole("button", { name: "Hide the indicator" })
    await userEvent.click(toggle)
    await waitFor(() => expect(region(canvasElement, "polite")).toBe(""), {
      timeout: 300,
    })
    await userEvent.click(toggle)
    await userEvent.click(canvas.getByRole("button", { name: "Next turn" }))
    await waitFor(() => expect(region(canvasElement, "polite")).toBe(said))
    await userEvent.click(canvas.getByRole("button", { name: "Save draft" }))
    await waitFor(() =>
      expect(region(canvasElement, "polite")).toBe("Draft saved."),
    )
    await userEvent.click(toggle)
    await wait(200)
    expect(region(canvasElement, "polite")).toBe("Draft saved.")
    toggle.blur()
  },
}

type Turn = {
  status: AgentStatus
  turnId: number
  label: string
  reply?: string
  suggestions?: number
}

const dots: Partial<Record<AgentStatus, StatusTone>> = {
  working: "info",
  waiting: "warning",
  done: "success",
}

type ViewProps = Pick<ScriptProps, "turn" | "approve" | "answer"> & {
  onDecide: (approved: boolean) => void
}

function TurnView({ turn, approve, answer, onDecide }: ViewProps) {
  if (turn.status === "working")
    return (
      <p className="flex items-center gap-2">
        <ShineIcon icon={IconChartBar} />
        <ShineText>{turn.label}</ShineText>
      </p>
    )
  if (turn.status === "waiting")
    return (
      <Approval>
        <span className="mt-1.5 flex gap-1.5">
          <Button ref={approve} size="xs" onClick={() => onDecide(true)}>
            Approve
          </Button>
          <Button variant="ghost" size="xs" onClick={() => onDecide(false)}>
            Decline
          </Button>
        </span>
      </Approval>
    )
  if (turn.status === "done")
    return (
      <p
        ref={answer}
        tabIndex={-1}
        className="rounded-md outline-ring focus-visible:outline-2 focus-visible:outline-offset-4"
      >
        {turn.reply}
      </p>
    )
  return <p className="text-faint-foreground">No work in progress</p>
}

type ScriptProps = {
  turn: Turn
  onTurn: React.Dispatch<React.SetStateAction<Turn>>
  onStart: () => void
  approve: React.RefObject<HTMLButtonElement | null>
  answer: React.RefObject<HTMLParagraphElement | null>
}

/* The turn sped up: handoffs and receipts go through the base useAnnouncer, which speaks through
   the LiveAnnouncer region. */
function TurnScreen({ turn, onTurn, onStart, approve, answer }: ScriptProps) {
  const { announce, region } = useAnnouncer()
  const timers = React.useRef<number[]>([])
  const later = (ms: number, run: () => void) =>
    timers.current.push(window.setTimeout(run, ms))
  React.useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const start = () => {
    timers.current.forEach(clearTimeout)
    onStart()
    onTurn((t) => ({
      status: "working",
      turnId: t.turnId + 1,
      label: "Working…",
    }))
    later(400, () => {
      onTurn((t) => ({ ...t, label: "Checking Meta Ads" }))
      announce("Budget control joined the conversation.")
    })
    later(2600, () => onTurn((t) => ({ ...t, status: "waiting" })))
  }
  const decide = (approved: boolean) => {
    if (approved) {
      announce("Approved. Paid media is back at work.")
      onTurn((t) => ({
        ...t,
        status: "working",
        label: "Changing the budget",
      }))
      later(900, () =>
        onTurn((t) => ({
          ...t,
          status: "done",
          reply: APPLIED_FULL,
          suggestions: 2,
        })),
      )
    } else {
      announce("Declined.")
      onTurn((t) => ({ ...t, status: "done", reply: REFUSED, suggestions: 1 }))
    }
  }
  return (
    <div className="grid content-start gap-2.5 p-4">
      <p className="flex items-center gap-1.5 text-xs leading-4 text-muted-foreground">
        <IconEye aria-hidden="true" stroke={1.75} className="size-3.5" />
        On screen
      </p>
      <AgentRow dot={dots[turn.status]} pulse={turn.status === "working"} />
      <div className="grid min-h-[120px] content-start gap-2 px-0.5 text-sm leading-[22px]">
        <TurnView
          turn={turn}
          approve={approve}
          answer={answer}
          onDecide={decide}
        />
      </div>
      <Button
        variant="outline"
        size="sm"
        className="justify-self-start"
        onClick={start}
      >
        <IconPlayerPlay aria-hidden="true" />
        Simulate a turn
      </Button>
      {region}
    </div>
  )
}

const SCALE = 15

/* A whole turn and the log of what was read; the log shows real time × 15. */
function LiveTurn({
  onAnnounce,
  onLatestReply,
  onPendingRequest,
  ...props
}: LiveAnnouncerProps) {
  const [turn, setTurn] = React.useState<Turn>({
    status: "idle",
    turnId: 0,
    label: "",
  })
  const [entries, setEntries] = React.useState<Announcement[]>([])
  const [mode, setMode] = React.useState<ReplyMode>("first-sentence")
  const approve = React.useRef<HTMLButtonElement>(null)
  const answer = React.useRef<HTMLParagraphElement>(null)
  const since = entries[0]?.at ?? 0
  const modeLabel = React.useId()
  return (
    <LiveAnnouncer
      {...props}
      status={turn.status}
      turnId={turn.turnId}
      reply={turn.reply}
      suggestions={turn.suggestions}
      request={REQUEST}
      replyMode={mode}
      stillWorkingInterval={2000}
      onAnnounce={(announcement) => {
        onAnnounce?.(announcement)
        setEntries((all) => [...all, announcement])
      }}
      onPendingRequest={() => {
        onPendingRequest?.()
        approve.current?.focus()
      }}
      onLatestReply={() => {
        onLatestReply?.()
        answer.current?.focus()
      }}
      className="grid w-[792px] max-w-full overflow-hidden rounded-xl bg-background ring-1 ring-border"
    >
      <div className="grid sm:grid-cols-2">
        <TurnScreen
          turn={turn}
          onTurn={setTurn}
          onStart={() => setEntries([])}
          approve={approve}
          answer={answer}
        />
        <AnnouncementLog
          entries={entries.map((entry) => ({
            ...entry,
            at: since + (entry.at - since) * SCALE,
          }))}
          since={since}
          empty="Nothing yet. Press “Simulate a turn”."
          className="border-t border-border-subtle bg-surface-raised p-4 sm:border-t-0 sm:border-l"
        />
      </div>
      <div className="grid gap-2 border-t border-border-subtle px-4 py-3 text-[13px] text-muted-foreground">
        <div className="flex flex-wrap items-center gap-3">
          <span id={modeLabel}>When the reply finishes:</span>
          <SegmentedControl<ReplyMode>
            aria-labelledby={modeLabel}
            value={mode}
            onValueChange={(value) => value && setMode(value)}
            className="h-8"
          >
            <SegmentedControlItem value="first-sentence">
              Announce the first sentence
            </SegmentedControlItem>
            <SegmentedControlItem value="full">
              Read the whole reply
            </SegmentedControlItem>
          </SegmentedControl>
        </div>
        <p className="flex flex-wrap gap-x-5 gap-y-1.5">
          <span className="flex items-center gap-1.5">
            <KbdGroup>
              <Kbd>⌥</Kbd>
              <Kbd>End</Kbd>
            </KbdGroup>
            goes to the latest reply
          </span>
          <span className="flex items-center gap-1.5">
            <KbdGroup>
              <Kbd>⌥</Kbd>
              <Kbd>A</Kbd>
            </KbdGroup>
            goes to the pending request
          </span>
        </p>
      </div>
    </LiveAnnouncer>
  )
}

const logged = (canvas: HTMLElement) =>
  Array.from(
    canvas.querySelectorAll(
      "[data-slot=announcement-log] li > span:nth-child(2)",
    ),
    (node) => node.textContent,
  )

export const Live: Story = {
  name: "Live: a whole turn and the log of what was read",
  render: (args) => <LiveTurn {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.click(
      canvas.getByRole("button", { name: "Simulate a turn" }),
    )
    const approve = await canvas.findByRole(
      "button",
      { name: "Approve" },
      { timeout: 4000 },
    )
    expect(logged(canvasElement)).toEqual([
      "Paid media is working.",
      "Budget control joined the conversation.",
      "Paid media is still working.",
      `Approval needed: ${REQUEST}.`,
    ])
    expect(canvasElement.querySelector("[data-slot=announcer]")).toBeNull()
    await userEvent.keyboard("{Alt>}a{/Alt}")
    expect(args.onPendingRequest).toHaveBeenCalledOnce()
    expect(approve).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(logged(canvasElement).at(-1)).toBe(
        "Reply ready: Applied the change. 2 suggestions.",
      ),
    )
    expect(
      logged(canvasElement).filter((text) => text === "Paid media is working."),
    ).toHaveLength(1)
    await userEvent.keyboard("{Alt>}{End}{/Alt}")
    expect(args.onLatestReply).toHaveBeenCalledOnce()
    expect(canvas.getByText(/I'll track the cost per purchase/)).toHaveFocus()
    const heard = logged(canvasElement).length
    await userEvent.click(
      canvas.getByRole("radio", { name: "Read the whole reply" }),
    )
    await wait(300)
    expect(logged(canvasElement)).toHaveLength(heard)
    await userEvent.click(
      canvas.getByRole("button", { name: "Simulate a turn" }),
    )
    await userEvent.click(
      await canvas.findByRole("button", { name: "Decline" }, { timeout: 4000 }),
    )
    await waitFor(() =>
      expect(region(canvasElement, "polite")).toBe(
        `Declined. Reply ready: ${REFUSED} 1 suggestion.`,
      ),
    )
    const log = canvasElement.querySelector("[data-slot=announcement-log] ol")
    expect(log).toHaveAttribute("data-overflow")
    expect(log).toHaveAttribute("tabindex", "0")
    await waitFor(() =>
      expect(
        (log?.scrollHeight ?? 0) -
          (log?.scrollTop ?? 0) -
          (log?.clientHeight ?? 0),
      ).toBeLessThanOrEqual(1),
    )
    await wait(300)
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}
