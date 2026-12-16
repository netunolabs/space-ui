import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconArrowUp,
  IconChevronDown,
  IconDots,
  IconMicrophone,
  IconPlus,
  IconWifi,
  IconWifiOff,
} from "@tabler/icons-react"
import * as React from "react"
import { hydrateRoot, type Root } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"

import { AgentAvatar } from "./agent-avatar"
import { ChatProse } from "./chat-prose"
import { IconAction } from "./icon-action"
import {
  type ConnectionStatus,
  OfflineBanner,
  OutboxMessage,
} from "./offline-banner"
import { StatusDot } from "./status-dot"

const NOW = new Date("2026-12-10T14:32:00-03:00").getTime()

const ago = (seconds: number) => NOW - seconds * 1000

const frame = "overflow-hidden rounded-xl bg-background ring-1 ring-border"

const meta = {
  title: "AI Chat/States/Offline",
  component: OfflineBanner,
  tags: ["autodocs"],
  args: {
    status: "offline",
    offlineSince: ago(5),
    now: NOW,
    onRetry: fn(),
  },
  decorators: [
    (Story, { parameters }) => (
      <div
        className={parameters.bare ? undefined : frame}
        style={{ width: `min(${parameters.width ?? 792}px, 100vw - 2rem)` }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof OfflineBanner>

export default meta
type Story = StoryObj<typeof meta>

/* In place of the agent's header. */
function TopBar({ working = true }: { working?: boolean }) {
  return (
    <div className="flex h-12 items-center gap-2 border-b border-border pr-2.5 pl-4 text-sm">
      <AgentAvatar hue="tide" size={16} />
      <span className="font-medium">Paid media</span>
      {working && (
        <span className="ml-1 inline-flex items-center gap-1.5 text-muted-foreground">
          <StatusDot pulse />
          Working
        </span>
      )}
      <IconAction label="More options" icon={IconDots} className="ml-auto" />
    </div>
  )
}

const REPLY =
  "I paused the 2 ad sets with a cost per purchase above $45.00. The Holiday Kit stays at $800.00 a day."

const ASK = "Raise it to $1,000.00 a day until Sunday"

function Bubble({ children }: { children: React.ReactNode }) {
  return (
    <p className="ml-auto w-fit max-w-[75%] rounded-[14px] bg-surface-recessed px-3.5 py-[9px] text-sm leading-[22px]">
      {children}
    </p>
  )
}

const banner = (canvasElement: HTMLElement) =>
  canvasElement.querySelector<HTMLElement>("[data-slot=offline-banner]")

const spoken = (canvasElement: HTMLElement) =>
  banner(canvasElement)?.querySelector("[aria-live=polite]")

const icon = (canvasElement: HTMLElement) =>
  banner(canvasElement)?.querySelector("[data-slot=icon-box]")

type Queued = { id: number; text: string; queued: boolean }

type ComposerProps = {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
}

/* In place of the real composer: the frame, on even while offline; Enter sends. */
function Composer({ value, onChange, onSubmit }: ComposerProps) {
  return (
    <div className="grid min-h-[88px] gap-1 rounded-[14px] bg-background p-2 shadow-composer focus-within:ring-1 focus-within:ring-input">
      <textarea
        rows={1}
        value={value}
        aria-label="Message to Paid media"
        placeholder="Ask Paid media for something…"
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || event.shiftKey) return
          event.preventDefault()
          onSubmit()
        }}
        className="min-h-6.5 resize-none bg-transparent px-1.5 py-0.5 text-sm leading-[22px] outline-none placeholder:text-faint-foreground"
      />
      <div className="mt-auto flex items-center gap-0.5">
        <IconAction label="Attach and more" icon={IconPlus} />
        <Button
          variant="ghost"
          size="sm"
          className="h-7 gap-1 rounded-lg px-1.5 font-normal text-muted-foreground has-[>svg]:px-1.5"
        >
          <span className="sr-only">Model: </span>Opus 5.5 · Medium
          <IconChevronDown
            aria-hidden="true"
            stroke={1.75}
            className="size-3.5 text-faint-foreground"
          />
        </Button>
        <span className="flex-1" />
        <IconAction label="Dictate" icon={IconMicrophone} />
        <Button
          size="icon-sm"
          aria-label="Send"
          disabled={!value.trim()}
          onClick={onSubmit}
          className="ml-1"
        >
          <IconArrowUp aria-hidden="true" stroke={2} />
        </Button>
      </div>
    </div>
  )
}

/* The "Try now" attempt takes 1.5 s; the queue goes out 300 ms after the connection returns. */
function useLiveConnection() {
  const [online, setOnline] = React.useState(true)
  const [tries, setTries] = React.useState(0)
  const [retrying, setRetrying] = React.useState(false)
  const timer = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => window.clearTimeout(timer.current), [])
  const later = (ms: number, run: () => void) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(run, ms)
  }
  const retry = () => {
    setTries((current) => current + 1)
    setRetrying(true)
    later(1500, () => setRetrying(false))
  }
  const toggle = (onBack: () => void) => {
    setTries(0)
    setRetrying(false)
    setOnline(!online)
    if (online) window.clearTimeout(timer.current)
    else later(300, onBack)
  }
  return { online, tries, retrying, retry, toggle }
}

/* Cut the internet, send a message with Enter and bring it back: the queue goes out and the bar closes in 2 s. */
function LiveDemo() {
  const connection = useLiveConnection()
  const { online } = connection
  const [draft, setDraft] = React.useState("")
  const [messages, setMessages] = React.useState<Queued[]>([])
  const [sent, setSent] = React.useState(0)
  const deliver = () => {
    setSent(messages.filter((message) => message.queued).length)
    setMessages((all) => all.map((message) => ({ ...message, queued: false })))
  }
  const toggle = () => {
    if (online) setSent(0)
    connection.toggle(deliver)
  }
  const submit = () => {
    if (!draft.trim()) return
    setMessages((all) => [
      ...all,
      { id: all.length, text: draft.trim(), queued: !online },
    ])
    setDraft("")
  }
  return (
    <>
      <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <Button variant="raised" size="sm" onClick={toggle}>
          {online ? (
            <IconWifiOff aria-hidden="true" stroke={1.75} />
          ) : (
            <IconWifi aria-hidden="true" stroke={1.75} />
          )}
          {online ? "Cut the internet" : "Bring the internet back"}
        </Button>
        <span className="text-xs text-muted-foreground">
          Online, the bar does not show. The icon turns amber after 30 s.
        </span>
      </div>
      <div className={frame}>
        <TopBar />
        <OfflineBanner
          status={online ? "online" : "offline"}
          attempt={connection.tries || undefined}
          retrying={connection.retrying}
          sentCount={sent}
          onRetry={connection.retry}
        />
        <div className="flex h-52 flex-col gap-3.5 overflow-y-auto p-4">
          <ChatProse className="mt-auto px-2">
            <p>{REPLY}</p>
          </ChatProse>
          {messages.map((message) =>
            message.queued ? (
              <OutboxMessage
                key={message.id}
                status="queued"
                onRemove={() =>
                  setMessages((all) => all.filter((m) => m.id !== message.id))
                }
              >
                <Bubble>{message.text}</Bubble>
              </OutboxMessage>
            ) : (
              <Bubble key={message.id}>{message.text}</Bubble>
            ),
          )}
        </div>
        <div className="px-4 pb-4">
          <Composer value={draft} onChange={setDraft} onSubmit={submit} />
        </div>
      </div>
    </>
  )
}

export const Online: Story = {
  name: "Online (hidden)",
  parameters: { bare: true },
  render: () => <LiveDemo />,
  play: async ({ canvas, canvasElement }) => {
    const wrapper = banner(canvasElement)?.firstElementChild as HTMLElement
    await expect(wrapper).toHaveAttribute("aria-hidden", "true")
    await waitFor(() => expect(wrapper.getBoundingClientRect().height).toBe(0))
    await userEvent.click(
      canvas.getByRole("button", { name: "Cut the internet" }),
    )
    await expect(wrapper).not.toHaveAttribute("aria-hidden")
    await waitFor(() =>
      expect(spoken(canvasElement)).toHaveTextContent(
        "You're offline. Whatever you send waits in the queue.",
      ),
    )
    const retry = canvas.getByRole("button", { name: "Try now" })
    await userEvent.click(retry)
    await expect(retry).toHaveAttribute("aria-disabled", "true")
    await expect(banner(canvasElement)).toHaveTextContent(
      "Reconnecting… attempt 1",
    )
    await expect(
      icon(canvasElement)?.querySelector("[data-slot=spinner]"),
    ).not.toBeNull()
    await waitFor(
      () =>
        expect(banner(canvasElement)).toHaveTextContent(
          "Still offline (attempt 1). Your message goes out when the internet is back.",
        ),
      { timeout: 2500 },
    )
    await expect(retry).not.toHaveAttribute("aria-disabled")
    await userEvent.type(
      canvas.getByRole("textbox", { name: "Message to Paid media" }),
      `${ASK}{Enter}`,
    )
    await expect(canvas.getByText("Queued")).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Bring the internet back" }),
    )
    await expect(banner(canvasElement)).toHaveTextContent("Back online.")
    await waitFor(() =>
      expect(spoken(canvasElement)).toHaveTextContent(
        "Back online. 1 message sent.",
      ),
    )
    await expect(banner(canvasElement)).toHaveTextContent(
      "Back online. 1 message sent.",
    )
    await expect(canvas.queryByText("Queued")).toBeNull()
    await waitFor(
      () => expect(wrapper).toHaveAttribute("aria-hidden", "true"),
      { timeout: 3000 },
    )
    await waitFor(() => expect(wrapper.getBoundingClientRect().height).toBe(0))
    canvas.getByRole("button", { name: "Cut the internet" }).blur()
  },
}

/* For the first 30 s the icon keeps the regular icon tone; the composer stays on. */
export const Offline: Story = {
  name: "No connection",
  render: (args) => (
    <>
      <TopBar />
      <OfflineBanner {...args} />
    </>
  ),
  play: async ({ args, canvas, canvasElement }) => {
    await expect(banner(canvasElement)).toHaveTextContent(
      "You're offline. Your message goes out when the internet is back. The agent keeps working.",
    )
    await expect(icon(canvasElement)).toHaveAttribute("data-tone", "default")
    await waitFor(() =>
      expect(spoken(canvasElement)).toHaveTextContent(
        "You're offline. Whatever you send waits in the queue.",
      ),
    )
    await waitFor(() => expect(spoken(canvasElement)).toBeEmptyDOMElement(), {
      timeout: 3000,
    })
    const retry = canvas.getByRole("button", { name: "Try now" })
    await userEvent.click(retry)
    await expect(args.onRetry).toHaveBeenCalledTimes(1)
    retry.blur()
  },
}

/* After 30 s offline the icon turns amber; here 1.5 s remain. */
export const TurnsAmber: Story = {
  name: "Amber after 30 s",
  render: function Render(args) {
    const [since] = React.useState(() => Date.now() - 28_500)
    return (
      <>
        <TopBar />
        <OfflineBanner {...args} offlineSince={since} now={undefined} />
      </>
    )
  },
  play: async ({ canvasElement }) => {
    await expect(icon(canvasElement)).toHaveAttribute("data-tone", "default")
    await waitFor(
      () => expect(icon(canvasElement)).toHaveAttribute("data-tone", "warning"),
      { timeout: 3000 },
    )
  },
}

export const Reconnecting: Story = {
  name: "Reconnecting (attempt n)",
  args: { status: "reconnecting", attempt: 3, offlineSince: ago(125) },
  render: (args) => (
    <>
      <TopBar />
      <OfflineBanner {...args} />
    </>
  ),
  play: async ({ canvasElement }) => {
    await expect(banner(canvasElement)).toHaveTextContent(
      /^Reconnecting… attempt 3\. Offline 2\smin ago\. Your message goes out when the internet is back\./,
    )
    await expect(icon(canvasElement)).toHaveAttribute("data-tone", "warning")
  },
}

/* The server HTML hydrates 40 s later: "1 min ago" and the amber only show on the client, with no mismatch. */
export const Hydrated: Story = {
  name: "Reconnecting, hydrated after the server",
  render: () => <div data-testid="ssr" />,
  play: async ({ canvas }) => {
    const host = canvas.getByTestId("ssr")
    const errors: unknown[] = []
    let root: Root | undefined
    const realNow = Date.now
    const start = realNow()
    let shift = 0
    Date.now = () => realNow() + shift
    try {
      const tree = (
        <OfflineBanner
          status="reconnecting"
          attempt={3}
          offlineSince={start - 25_000}
        />
      )
      host.innerHTML = renderToString(tree)
      shift = 40_000
      root = hydrateRoot(host, tree, {
        onRecoverableError: (error) => errors.push(error),
      })
      await waitFor(() =>
        expect(banner(host)).toHaveTextContent(
          /^Reconnecting… attempt 3\. Offline 1\smin ago\. Your message/,
        ),
      )
      await expect(icon(host)).toHaveAttribute("data-tone", "warning")
      await expect(errors).toEqual([])
    } finally {
      Date.now = realNow
      root?.unmount()
    }
  },
}

/* The return stays in view in this story; in the one above, the bar closes by itself in 2 s. */
export const Reconnected: Story = {
  name: "Reconnected (2 s)",
  render: function Render(args) {
    const [online, setOnline] = React.useState(false)
    React.useEffect(() => setOnline(true), [])
    return (
      <>
        <TopBar />
        <OfflineBanner
          {...args}
          status={online ? "online" : "offline"}
          sentCount={1}
          backDuration={Number.POSITIVE_INFINITY}
        />
      </>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() =>
      expect(banner(canvasElement)).toHaveAttribute("data-open"),
    )
    await expect(banner(canvasElement)).toHaveTextContent(
      "Back online. 1 message sent.",
    )
    await expect(icon(canvasElement)).toHaveAttribute("data-tone", "success")
    await waitFor(() =>
      expect(spoken(canvasElement)).toHaveTextContent(
        "Back online. 1 message sent.",
      ),
    )
    await expect(canvas.queryByRole("button", { name: "Try now" })).toBeNull()
  },
}

function RetryDemo(args: React.ComponentProps<typeof OfflineBanner>) {
  const [status, setStatus] = React.useState<ConnectionStatus>("offline")
  const [retrying, setRetrying] = React.useState(false)
  const timer = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => window.clearTimeout(timer.current), [])
  const retry = () => {
    args.onRetry?.()
    setRetrying(true)
    timer.current = window.setTimeout(() => {
      setRetrying(false)
      setStatus("online")
    }, 600)
  }
  return (
    <>
      <TopBar />
      <OfflineBanner
        {...args}
        status={status}
        retrying={retrying}
        attempt={retrying ? 1 : undefined}
        onRetry={retry}
        backDuration={Number.POSITIVE_INFINITY}
      />
    </>
  )
}

/* "Try now" worked from the keyboard: the button leaves on return and focus stays on the bar, not the body. */
export const RetrySucceeds: Story = {
  name: "Try now worked (focus stays on the bar)",
  render: (args) => <RetryDemo {...args} />,
  play: async ({ args, canvas, canvasElement }) => {
    const retry = canvas.getByRole("button", { name: "Try now" })
    retry.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onRetry).toHaveBeenCalledTimes(1)
    await expect(retry).toHaveAttribute("aria-disabled", "true")
    await expect(retry).toHaveFocus()
    await waitFor(() =>
      expect(banner(canvasElement)).toHaveTextContent("Back online."),
    )
    await expect(canvas.queryByRole("button", { name: "Try now" })).toBeNull()
    await expect(banner(canvasElement)).toHaveFocus()
    await expect(document.activeElement).not.toBe(document.body)
    banner(canvasElement)?.blur()
  },
}

const bannerRef = React.createRef<HTMLDivElement>()

/* With the app's ref on the bar, the "Try now" that leaves still keeps focus on it. */
export const RetrySucceedsWithRef: Story = {
  name: "Try now worked, with the app's ref",
  render: (args) => <RetryDemo {...args} ref={bannerRef} />,
  play: async (context) => {
    await RetrySucceeds.play?.(context)
    await expect(bannerRef.current).toBe(banner(context.canvasElement))
  },
}

export const Mobile: Story = {
  name: "Offline on a phone",
  parameters: { width: 360 },
  args: { agentWorking: false },
  render: (args) => (
    <>
      <TopBar working={false} />
      <OfflineBanner {...args} />
    </>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(banner(canvasElement)).toHaveTextContent(
      "You're offline. Your message goes out when the internet is back.Try now",
    )
    const retry = canvas.getByRole("button", { name: "Try now" })
    await expect(retry.getBoundingClientRect().right).toBeLessThanOrEqual(
      canvasElement
        .querySelector("[data-slot=offline-banner]")
        ?.getBoundingClientRect().right ?? 0,
    )
  },
}

const onEdit = fn()
const onRemove = fn()

/* The queued message fades to 60% with the clock; it can be edited or removed from the queue. */
export const Queued: Story = {
  name: "Queued message (clock)",
  args: { offlineSince: ago(45) },
  render: (args) => (
    <>
      <OfflineBanner {...args} />
      <div className="grid gap-3.5 p-4">
        <ChatProse className="px-2">
          <p>{REPLY}</p>
        </ChatProse>
        <OutboxMessage status="queued" onEdit={onEdit} onRemove={onRemove}>
          <Bubble>{ASK}</Bubble>
        </OutboxMessage>
      </div>
    </>
  ),
  play: async ({ canvas, canvasElement }) => {
    onEdit.mockClear()
    onRemove.mockClear()
    const message = canvasElement.querySelector("[data-slot=outbox-message]")
    await expect(message).toHaveAttribute("data-status", "queued")
    await expect(
      getComputedStyle(message?.firstElementChild as Element).opacity,
    ).toBe("0.6")
    await expect(canvas.getByText("Queued")).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Edit message in the queue" }),
    )
    await expect(onEdit).toHaveBeenCalledTimes(1)
    const remove = canvas.getByRole("button", {
      name: "Remove message from the queue",
    })
    await userEvent.click(remove)
    await expect(onRemove).toHaveBeenCalledTimes(1)
    remove.blur()
  },
}

const onResend = fn()

export const Failed: Story = {
  name: "Send failed",
  render: () => (
    <div className="grid gap-3.5 p-4">
      <ChatProse className="px-2">
        <p>{REPLY}</p>
      </ChatProse>
      <OutboxMessage status="failed" onRetry={onResend}>
        <Bubble>{ASK}</Bubble>
      </OutboxMessage>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    onResend.mockClear()
    const message = canvasElement.querySelector("[data-slot=outbox-message]")
    await expect(
      getComputedStyle(message?.firstElementChild as Element).opacity,
    ).toBe("1")
    await expect(canvas.getByText(/Not sent/)).toHaveClass(
      "text-status-danger-text",
    )
    const resend = canvas.getByRole("button", { name: "Try again" })
    await userEvent.click(resend)
    await expect(onResend).toHaveBeenCalledTimes(1)
    resend.blur()
  },
}
