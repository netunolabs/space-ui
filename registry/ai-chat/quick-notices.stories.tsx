import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconCalendarPlus,
  IconDots,
  IconLink,
  IconPlayerPlay,
} from "@tabler/icons-react"
import type { ToastOptions } from "@ui-sdk/react/toast"
import * as React from "react"
import { expect, fn, spyOn, userEvent, waitFor, within } from "storybook/test"

import { Button } from "@/components/ui/button"
import { createToaster, Toaster } from "@/components/ui/toast"

import { AgentAvatar } from "./agent-avatar"
import { formatDayTime } from "./chat-format"
import { Duration } from "./chat-time"
import { withHover } from "./fixtures/css-state"
import { IconAction } from "./icon-action"
import {
  createNotices,
  NoticeCenter,
  type NoticeItem,
  type NoticesToaster,
  QuickNotices,
  type QuickNoticesProps,
} from "./quick-notices"

const NOW = new Date("2026-12-10T14:32:00-03:00").getTime()

const SCHEDULED = `Post scheduled for ${formatDayTime("2026-12-11T18:00:00-03:00")}`

const REFUSED =
  "Instagram rejected the replies to @ana.paula, @dudacosta and @marimakeup because the comments were deleted before they were sent."

const LONG = {
  title: "3 replies weren't published",
  description: `${REFUSED} The other 29 were published.`,
}

const LONG_TOAST = `${REFUSED} The other 29 replies were published as usual. If you like, Community manager can send a direct message to these three people with the Holiday Kit coupon.`

const HISTORY: NoticeItem[] = [
  { id: "long", type: "warning", ...LONG, createdAt: NOW - 2 * 60_000 },
  {
    id: "scheduled",
    type: "success",
    title: SCHEDULED,
    description: "Holiday Kit carousel on Instagram @lumicosmetics.",
    createdAt: NOW - 14 * 60_000,
  },
  {
    id: "report",
    type: "info",
    title: "Report exported",
    description:
      "Holiday Kit performance, Dec 1 – 9. Spreadsheet with 48 rows.",
    createdAt: new Date("2026-12-09T18:05:00-03:00").getTime(),
  },
]

const retry = fn()
const view = fn()
const undo = fn()

const meta = {
  title: "AI Chat/States/Quick notices",
  component: QuickNotices,
  subcomponents: { NoticeCenter },
  tags: ["autodocs"],
  args: { onSeeMore: fn() },
  parameters: {
    docs: { story: { inline: false, iframeHeight: 360 } },
  },
  beforeEach: () => {
    retry.mockClear()
    view.mockClear()
    undo.mockClear()
  },
} satisfies Meta<typeof QuickNotices>

export default meta
type Story = StoryObj<typeof meta>

const page = within(document.body)

const toastOf = (title: string) =>
  page
    .queryAllByText(title)
    .map((node) => node.closest<HTMLElement>("li"))
    .find(Boolean) ?? null

const announced = (priority: "polite" | "assertive") =>
  document.querySelector(
    `[data-ui-sdk-announcer="${priority === "polite" ? "" : "assertive"}"]`,
  )?.textContent ?? ""

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

type DemoProps = QuickNoticesProps & {
  notice: ToastOptions<React.ReactNode> & { title: string }
  toaster?: NoticesToaster
  children?: React.ReactNode
}

const CLOSE = "li:not([inert]) [aria-label='Close notice']"

function focusWhenShown(selector: string, frames = 20) {
  const target = document.querySelector<HTMLElement>(selector)
  if (target) target.focus()
  else if (frames > 0)
    requestAnimationFrame(() => focusWhenShown(selector, frames - 1))
}

/* Shows the notice on load, with a fixed id so StrictMode doesn't double it. Once closed, "Show again"
   gets the focus; on reopening, the notice's X does. */
function NoticeDemo({ notice, toaster: given, children, ...props }: DemoProps) {
  const [toaster] = React.useState(() => given ?? createNotices())
  const [closed, setClosed] = React.useState(false)
  const again = React.useRef<HTMLButtonElement>(null)
  const show = React.useCallback(() => {
    setClosed(false)
    toaster({
      id: "demo",
      duration: Number.POSITIVE_INFINITY,
      ...notice,
      onDismiss: () => setClosed(true),
    })
  }, [toaster, notice])
  React.useEffect(() => {
    show()
    return () => toaster.dismiss()
  }, [show, toaster])
  React.useEffect(() => {
    if (closed) again.current?.focus()
  }, [closed])
  return (
    <div className="grid gap-3">
      {children}
      {closed && (
        <Button
          ref={again}
          variant="outline"
          size="sm"
          className="justify-self-start"
          onClick={() => {
            show()
            focusWhenShown(CLOSE)
          }}
        >
          <IconPlayerPlay aria-hidden="true" />
          Show again
        </Button>
      )}
      <QuickNotices toaster={toaster} {...props} />
    </div>
  )
}

const closeAndReopen = async (title: string) => {
  await userEvent.click(page.getByRole("button", { name: "Close notice" }))
  await waitFor(() => expect(toastOf(title)).toBeNull())
  await reopen(title)
}

const reopen = async (title: string) => {
  const again = await page.findByRole("button", { name: "Show again" })
  await waitFor(() => expect(again).toHaveFocus())
  await userEvent.click(again)
  await waitFor(() => expect(toastOf(title)).toBeVisible())
  const close = page.getByRole("button", { name: "Close notice" })
  await waitFor(() => expect(close).toHaveFocus())
  expect(page.queryByRole("button", { name: "Show again" })).toBeNull()
  close.blur()
}

const INFO = { type: "info", title: "Message link copied" } as const

export const Info: Story = {
  name: "Information",
  render: (args) => <NoticeDemo {...args} notice={INFO} />,
  play: async () => {
    await waitFor(() => expect(toastOf(INFO.title)).toBeVisible())
    const region = page.getByRole("region", { name: "Notices" })
    expect(region).toHaveAttribute("data-side", "bottom")
    expect(toastOf(INFO.title)).toHaveAttribute("data-type", "info")
    expect(
      toastOf(INFO.title)?.querySelector("[data-slot=icon-box]"),
    ).toHaveAttribute("data-tone", "default")
    expect(page.queryByRole("button", { name: "Show again" })).toBeNull()
    await closeAndReopen(INFO.title)
  },
}

/* In ui-sdk, `className` can be a function of the region's state: its class adds to the stack's. */
export const ClassNameFromState: Story = {
  name: "Class that depends on the state",
  render: (args) => (
    <NoticeDemo
      {...args}
      notice={INFO}
      className={(state) => `notices-on-${state.side}`}
    />
  ),
  play: async () => {
    await waitFor(() => expect(toastOf(INFO.title)).toBeVisible())
    const region = page.getByRole("region", { name: "Notices" })
    await expect(region).toHaveClass("notices-on-bottom")
    await expect(region).toHaveClass("fixed")
  },
}

const SUCCESS = {
  type: "success",
  title: "Instagram connected",
  description: "@lumicosmetics can now be used by all agents.",
} as const

export const Success: Story = {
  name: "Success",
  render: (args) => <NoticeDemo {...args} notice={SUCCESS} />,
  play: async () => {
    await waitFor(() => expect(toastOf(SUCCESS.title)).toBeVisible())
    expect(
      toastOf(SUCCESS.title)?.querySelector("[data-slot=icon-box]"),
    ).toHaveAttribute("data-tone", "success")
    await waitFor(() =>
      expect(announced("polite")).toContain("Instagram connected"),
    )
    expect(announced("assertive")).not.toContain("Instagram connected")
  },
}

const WARNING = {
  type: "warning",
  title: "Image credits running out",
  description: "12 of 200 credits left this month. They renew on January 1.",
} as const

export const Warning: Story = {
  name: "Warning",
  render: (args) => <NoticeDemo {...args} notice={WARNING} />,
  play: async () => {
    await waitFor(() => expect(toastOf(WARNING.title)).toBeVisible())
    expect(
      toastOf(WARNING.title)?.querySelector("[data-slot=icon-box]"),
    ).toHaveAttribute("data-tone", "warning")
    await closeAndReopen(WARNING.title)
  },
}

const ERROR = {
  type: "error",
  title: "The report couldn't be exported",
  description: "Meta Ads didn't respond. Nothing was lost.",
  action: { label: "Try again", onAction: () => retry() },
} as const

export const Failure: Story = {
  name: "Error",
  render: (args) => <NoticeDemo {...args} notice={ERROR} />,
  play: async () => {
    await waitFor(() => expect(toastOf(ERROR.title)).toBeVisible())
    expect(
      toastOf(ERROR.title)?.querySelector("[data-slot=icon-box]"),
    ).toHaveAttribute("data-tone", "danger")
    await waitFor(() => expect(announced("assertive")).toContain(ERROR.title))
    await userEvent.click(page.getByRole("button", { name: "Try again" }))
    expect(retry).toHaveBeenCalledOnce()
    await waitFor(() => expect(toastOf(ERROR.title)).toBeNull())
    await reopen(ERROR.title)
  },
}

const LOADING = {
  type: "loading",
  title: "Exporting the Holiday Kit report…",
  description: "Takes about 30 s. You can keep using Orbit.",
  duration: undefined,
} as const

function LoadingDemo(props: QuickNoticesProps) {
  const [toaster] = React.useState(() => createNotices(300))
  return <NoticeDemo {...props} toaster={toaster} notice={LOADING} />
}

/* This example's queue clears in 300 ms: the loading notice stays until it is replaced. */
export const Loading: Story = {
  name: "Loading (doesn't go away on its own)",
  render: (args) => <LoadingDemo {...args} />,
  play: async () => {
    await waitFor(() => expect(toastOf(LOADING.title)).toBeVisible())
    expect(
      toastOf(LOADING.title)?.querySelector("[data-slot=spinner]"),
    ).not.toBeNull()
    await wait(900)
    expect(toastOf(LOADING.title)).toBeVisible()
  },
}

/* "Undo" swaps the notice in place, without closing it; "View" closes it and goes to the post. */
function UndoDemo(props: QuickNoticesProps) {
  const [toaster] = React.useState(() =>
    createNotices(Number.POSITIVE_INFINITY),
  )
  const scheduled: DemoProps["notice"] = React.useMemo(() => {
    const again = (): ToastOptions<React.ReactNode> => ({
      type: "info",
      title: "Scheduling undone",
      description: "The carousel went back to drafts.",
      action: {
        label: "Schedule again",
        dismiss: false,
        onAction: () => void toaster.update("demo", notice),
      },
      cancel: undefined,
    })
    const notice: DemoProps["notice"] = {
      type: "success",
      title: SCHEDULED,
      description: "Holiday Kit carousel on Instagram @lumicosmetics.",
      action: {
        label: "Undo",
        dismiss: false,
        onAction: () => {
          undo()
          toaster.update("demo", again())
        },
      },
      cancel: { label: "View", onCancel: () => view() },
    }
    return notice
  }, [toaster])
  return <NoticeDemo {...props} toaster={toaster} notice={scheduled} />
}

export const WithAction: Story = {
  name: "With actions (Undo, View)",
  render: (args) => <UndoDemo {...args} />,
  play: async () => {
    await waitFor(() => expect(toastOf(SCHEDULED)).toBeVisible())
    await userEvent.click(page.getByRole("button", { name: "Undo" }))
    expect(undo).toHaveBeenCalledOnce()
    await waitFor(() => expect(toastOf("Scheduling undone")).toBeVisible())
    expect(page.queryByRole("button", { name: "View" })).toBeNull()
    await userEvent.click(page.getByRole("button", { name: "Schedule again" }))
    await waitFor(() => expect(toastOf(SCHEDULED)).toBeVisible())
    await userEvent.click(page.getByRole("button", { name: "View" }))
    expect(view).toHaveBeenCalledOnce()
    await waitFor(() => expect(toastOf(SCHEDULED)).toBeNull())
    await reopen(SCHEDULED)
  },
}

function TopBar({ children }: { children?: React.ReactNode }) {
  return (
    <div className="flex h-12 w-full items-center gap-2 pr-2.5 pl-4 text-sm">
      <AgentAvatar hue="uranus" size={16} />
      <span className="font-medium">Community manager</span>
      <span className="ml-auto flex gap-0.5">
        {children}
        <IconAction label="More options" icon={IconDots} />
      </span>
    </div>
  )
}

const LONG_NOTICE = {
  type: "warning",
  title: LONG.title,
  description: LONG_TOAST,
} as const

const SCHEDULED_SHORT = {
  type: "success",
  title: SCHEDULED,
  action: { label: "Undo", onAction: () => undo() },
} as const

/* "View more" opens the center, where the notice shows in full. */
function SeeMoreDemo({ onSeeMore, ...props }: QuickNoticesProps) {
  const [open, setOpen] = React.useState(false)
  return (
    <NoticeDemo
      {...props}
      notice={LONG_NOTICE}
      onSeeMore={(notice) => {
        onSeeMore?.(notice)
        setOpen(true)
      }}
    >
      <div className="w-full max-w-[600px] rounded-xl bg-background ring-1 ring-border">
        <TopBar>
          <NoticeCenter
            notices={HISTORY.slice(0, 1)}
            now={NOW}
            open={open}
            onOpenChange={setOpen}
          />
        </TopBar>
      </div>
    </NoticeDemo>
  )
}

export const LongText: Story = {
  name: "Long text with 'View more'",
  render: (args) => <SeeMoreDemo {...args} />,
  play: async ({ args }) => {
    await waitFor(() => expect(toastOf(LONG.title)).toBeVisible())
    const description = page.getByText(LONG_TOAST)
    expect(description.scrollHeight).toBeGreaterThan(description.clientHeight)
    await userEvent.click(page.getByRole("button", { name: "View more" }))
    expect(args.onSeeMore).toHaveBeenCalledWith(
      expect.objectContaining({ title: LONG.title }),
    )
    const center = await page.findByRole("dialog", { name: "Notices" })
    await waitFor(() =>
      expect(within(center).getByText(LONG.description)).toBeVisible(),
    )
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull())
    await waitFor(() => expect(toastOf(LONG.title)).toBeVisible())
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

const swapped = createNotices(Number.POSITIVE_INFINITY)

const SHORT_TOAST = "The other 29 replies were published."

/* A description swapped in the same notice is measured again: short, "View more" goes away; long, it comes back. */
export const SeeMoreFollowsText: Story = {
  name: "'View more' follows the swapped description",
  render: (args) => (
    <NoticeDemo {...args} toaster={swapped} notice={LONG_NOTICE} />
  ),
  play: async () => {
    await waitFor(() => expect(toastOf(LONG.title)).toBeVisible())
    const seeMore = () => page.queryByRole("button", { name: "View more" })
    await waitFor(() => expect(seeMore()).toBeVisible())
    swapped.update("demo", { description: SHORT_TOAST })
    await waitFor(() => expect(page.getByText(SHORT_TOAST)).toBeVisible())
    await waitFor(() => expect(seeMore()).toBeNull())
    swapped.update("demo", { description: LONG_TOAST })
    await waitFor(() => expect(seeMore()).toBeVisible())
    swapped.update("demo", { description: `${LONG_TOAST} ${SHORT_TOAST}` })
    await waitFor(() => expect(seeMore()).toBeVisible())
    swapped.update("demo", { description: SHORT_TOAST })
    await waitFor(() => expect(seeMore()).toBeNull())
  },
}

function MobileFrame(props: QuickNoticesProps) {
  return (
    <div className="mx-auto h-[210px] w-[360px] overflow-hidden rounded-b-xl border-x border-b border-border bg-background">
      <div className="border-b border-border">
        <TopBar />
      </div>
      <div className="p-4">
        <NoticeDemo {...props} className="w-[328px]" notice={SCHEDULED_SHORT}>
          <div className="grid gap-2.5 text-sm leading-[22px]">
            <p className="ml-auto w-fit max-w-[75%] rounded-[14px] bg-surface-recessed px-3.5 py-[9px]">
              Reply to yesterday's comments
            </p>
            <p className="flex min-h-7 items-center px-2 text-muted-foreground">
              Worked for&nbsp;
              <Duration seconds={70} />
            </p>
          </div>
        </NoticeDemo>
      </div>
    </div>
  )
}

const expectTopCenter = () => {
  const region = page.getByRole("region", { name: "Notices" })
  expect(region).toHaveAttribute("data-side", "top")
  expect(region).toHaveAttribute("data-align", "center")
  expect(region.getBoundingClientRect().top).toBe(56)
}

export const Mobile: Story = {
  name: "On mobile: at the top, under the bar",
  parameters: { layout: "fullscreen" },
  render: (args) => <MobileFrame {...args} placement="top-center" />,
  play: async () => {
    await waitFor(() => expect(toastOf(SCHEDULED)).toBeVisible())
    expectTopCenter()
  },
}

const NARROW = "(max-width: 639px)"

const narrow = { matches: false, listeners: new Set<() => void>() }

/* The test Chromium is 1024px wide: the mobile query becomes a switch that the play function turns on. */
function fakeNarrowScreen() {
  narrow.matches = false
  narrow.listeners.clear()
  const real = window.matchMedia.bind(window)
  const fake = {
    media: NARROW,
    get matches() {
      return narrow.matches
    },
    addEventListener: (_: string, listener: () => void) =>
      narrow.listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) =>
      narrow.listeners.delete(listener),
  } as unknown as MediaQueryList
  const spy = spyOn(window, "matchMedia").mockImplementation((query) =>
    query === NARROW ? fake : real(query),
  )
  return () => spy.mockRestore()
}

/* With `placement="auto"`, below 640px the stack leaves the bottom corner and goes to the top, centered. */
export const MobileAuto: Story = {
  name: "On mobile: moves to the top on its own below 640px",
  parameters: { layout: "fullscreen" },
  beforeEach: fakeNarrowScreen,
  render: (args) => <MobileFrame {...args} />,
  play: async () => {
    await waitFor(() => expect(toastOf(SCHEDULED)).toBeVisible())
    const region = page.getByRole("region", { name: "Notices" })
    expect(region).toHaveAttribute("data-side", "bottom")
    expect(region).toHaveAttribute("data-align", "end")
    narrow.matches = true
    for (const notify of narrow.listeners) notify()
    await waitFor(() => expect(region).toHaveAttribute("data-side", "top"))
    expectTopCenter()
  },
}

const nextFrame = () =>
  new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))

/* A finger dragging the notice: ui-sdk follows the pointer events, which the play function fires in 5 steps. */
async function swipe(element: HTMLElement, dy: number) {
  const box = element.getBoundingClientRect()
  const at = (step: number): PointerEventInit => ({
    bubbles: true,
    pointerId: 7,
    pointerType: "touch",
    isPrimary: true,
    button: 0,
    buttons: 1,
    clientX: box.left + box.width / 2,
    clientY: box.top + box.height / 2 + (dy * step) / 5,
  })
  element.dispatchEvent(new PointerEvent("pointerdown", at(0)))
  for (let step = 1; step <= 5; step++) {
    element.dispatchEvent(new PointerEvent("pointermove", at(step)))
    await nextFrame()
  }
  element.dispatchEvent(new PointerEvent("pointerup", { ...at(5), buttons: 0 }))
}

/* At the top, dragging up dismisses; dragging down, the notice returns to its place. */
export const MobileSwipe: Story = {
  name: "On mobile: drag to dismiss",
  parameters: { layout: "fullscreen" },
  render: (args) => <MobileFrame {...args} placement="top-center" />,
  play: async () => {
    await waitFor(() => expect(toastOf(SCHEDULED)).toBeVisible())
    const notice = toastOf(SCHEDULED) as HTMLElement
    await swipe(notice, 60)
    await waitFor(() => expect(notice).not.toHaveAttribute("data-swiping"))
    expect(notice.style.getPropertyValue("--toast-swipe-y")).toBe("")
    expect(toastOf(SCHEDULED)).toBeVisible()
    await swipe(notice, -60)
    await waitFor(() =>
      expect(notice).toHaveAttribute("data-swipe-direction", "up"),
    )
    await waitFor(() => expect(toastOf(SCHEDULED)).toBeNull())
    await reopen(SCHEDULED)
  },
}

/* The real notices: 4 s on screen, paused while the mouse or the focus is on them. */
function LiveDemo(props: QuickNoticesProps) {
  const [toaster] = React.useState(() => createNotices())
  return (
    <div className="flex min-h-72 items-start gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={() =>
          toaster.success(SCHEDULED, {
            action: { label: "Undo", onAction: () => undo() },
          })
        }
      >
        <IconCalendarPlus aria-hidden="true" />
        Schedule post
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={() => toaster.info("Message link copied")}
      >
        <IconLink aria-hidden="true" />
        Copy message link
      </Button>
      <QuickNotices toaster={toaster} {...props} />
    </div>
  )
}

export const Live: Story = {
  name: "Live: goes away in 4 s, pauses on hover",
  render: (args) => <LiveDemo {...args} />,
  play: async () => {
    await userEvent.click(
      page.getByRole("button", { name: "Copy message link" }),
    )
    await waitFor(() => expect(toastOf(INFO.title)).toBeVisible())
    await userEvent.hover(toastOf(INFO.title) as HTMLElement)
    await wait(4400)
    expect(toastOf(INFO.title)).toBeVisible()
    await userEvent.unhover(toastOf(INFO.title) as HTMLElement)
    await userEvent.hover(page.getByRole("button", { name: "Schedule post" }))
    await waitFor(() => expect(toastOf(INFO.title)).toBeNull(), {
      timeout: 6000,
    })
  },
}

/* Focus on a button of the notice also holds the timer: F6 reaches the notice and Tab its X. */
export const LiveFocus: Story = {
  name: "Live: focus also holds the notice",
  render: (args) => <LiveDemo {...args} />,
  play: async () => {
    await userEvent.click(
      page.getByRole("button", { name: "Copy message link" }),
    )
    await waitFor(() => expect(toastOf(INFO.title)).toBeVisible())
    await userEvent.keyboard("{F6}")
    await waitFor(() =>
      expect(toastOf(INFO.title)).toContainElement(
        document.activeElement as HTMLElement,
      ),
    )
    await userEvent.tab()
    expect(page.getByRole("button", { name: "Close notice" })).toHaveFocus()
    await wait(4400)
    expect(toastOf(INFO.title)).toBeVisible()
    await userEvent.keyboard("{F6}")
    expect(toastOf(INFO.title)).not.toContainElement(
      document.activeElement as HTMLElement,
    )
    await waitFor(() => expect(toastOf(INFO.title)).toBeNull(), {
      timeout: 6000,
    })
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

const kitToasts = createToaster({ duration: Number.POSITIVE_INFINITY })
const chatNotices = createNotices(Number.POSITIVE_INFINITY)

const EXPIRING = "Access to Meta Ads expires in 3 days"
const EDIT_FAILED = "The message couldn't be edited"
const REPLIED = "Question box replies published"

/* The Toaster comes first, so ui-sdk alone would always give F6 to the Notices, mounted last. */
function TwoRegionsDemo(props: QuickNoticesProps) {
  return (
    <div className="flex min-h-72 items-start">
      <Button variant="outline" size="sm">
        Edit the message
      </Button>
      <Toaster toaster={kitToasts} align="start" />
      <QuickNotices {...props} toaster={chatNotices} />
    </div>
  )
}

const focusIn = (title: string) =>
  waitFor(() =>
    expect(toastOf(title)).toContainElement(
      document.activeElement as HTMLElement,
    ),
  )

/* With both stacks open, F6 goes to the newest toast and a second F6 goes back, even if another one arrives. */
export const SharedShortcut: Story = {
  name: "F6 with the kit's Toaster on the same screen",
  render: (args) => <TwoRegionsDemo {...args} />,
  play: async () => {
    kitToasts.dismiss()
    chatNotices.dismiss()
    const origin = page.getByRole("button", { name: "Edit the message" })
    chatNotices.warning(EXPIRING)
    await waitFor(() => expect(toastOf(EXPIRING)).toBeVisible())
    kitToasts.error(EDIT_FAILED)
    await waitFor(() => expect(toastOf(EDIT_FAILED)).toBeVisible())
    origin.focus()
    await userEvent.keyboard("{F6}")
    await focusIn(EDIT_FAILED)
    chatNotices.success(REPLIED)
    await waitFor(() => expect(toastOf(REPLIED)).toBeVisible())
    await userEvent.keyboard("{F6}")
    await waitFor(() => expect(origin).toHaveFocus())
    await userEvent.keyboard("{F6}")
    await focusIn(REPLIED)
    await userEvent.keyboard("{F6}")
    await waitFor(() => expect(origin).toHaveFocus())
    kitToasts.dismiss()
    chatNotices.dismiss()
    origin.blur()
  },
}

/* With nothing focused, F6 still reaches the newest toast, and a second F6 leaves the stack instead of holding the focus. */
export const ShortcutFromPage: Story = {
  name: "F6 with nothing focused",
  render: (args) => <TwoRegionsDemo {...args} />,
  play: async () => {
    kitToasts.dismiss()
    chatNotices.dismiss()
    chatNotices.warning(EXPIRING)
    await waitFor(() => expect(toastOf(EXPIRING)).toBeVisible())
    await userEvent.click(document.body)
    await expect(document.body).toHaveFocus()
    await userEvent.keyboard("{F6}")
    await focusIn(EXPIRING)
    await userEvent.keyboard("{F6}")
    await waitFor(() => expect(document.body).toHaveFocus())
    await expect(toastOf(EXPIRING)).toBeVisible()
    chatNotices.dismiss()
  },
}

function CenterFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[480px] w-[600px] max-w-full">
      <div className="rounded-xl bg-background ring-1 ring-border">
        <TopBar>{children}</TopBar>
      </div>
    </div>
  )
}

const COPIED: NoticeItem = {
  id: "copied",
  type: "info",
  title: "Message link copied",
  createdAt: NOW - 30_000,
}

function CenterDemo({ initial }: { initial: NoticeItem[] }) {
  const [items, setItems] = React.useState(initial)
  return (
    <CenterFrame>
      <NoticeCenter
        notices={items}
        now={NOW}
        defaultOpen
        onDismiss={(id) => setItems((all) => all.filter((n) => n.id !== id))}
        onClear={() => setItems([])}
      />
    </CenterFrame>
  )
}

export const CenterEmpty: Story = {
  name: "Empty center",
  render: () => <CenterDemo initial={[COPIED]} />,
  play: async () => {
    const center = await page.findByRole("dialog", { name: "Notices" })
    await userEvent.click(
      within(center).getByRole("button", { name: "Clear all" }),
    )
    await waitFor(() =>
      expect(within(center).getByText("No notices yet")).toBeVisible(),
    )
    expect(within(center).getByRole("button", { name: "Close" })).toHaveFocus()
    expect(
      within(center).getByRole("button", { name: "Clear all" }),
    ).toBeDisabled()
    within(center).getByRole("button", { name: "Close" }).blur()
  },
}

export const CenterItems: Story = {
  name: "Center with items",
  render: () => <CenterDemo initial={[COPIED, ...HISTORY]} />,
  play: async () => {
    const writeText = spyOn(
      navigator.clipboard,
      "writeText",
    ).mockResolvedValue()
    const center = await page.findByRole("dialog", { name: "Notices" })
    expect(within(center).getAllByRole("listitem")).toHaveLength(4)
    await waitFor(() =>
      expect(within(center).getByText("2 min ago")).toBeVisible(),
    )
    expect(within(center).getByText("yesterday, 18:05")).toBeVisible()
    const [first, second] = within(center).getAllByRole("listitem")
    const actionsOf = (item: HTMLElement) =>
      within(item).getByRole("button", { name: "Copy notice" })
        .parentElement as HTMLElement
    const shown = (item: HTMLElement) =>
      getComputedStyle(actionsOf(item)).opacity
    expect(shown(first)).toBe("0")
    expect(shown(second)).toBe("0")
    await withHover(second, () => {
      expect(shown(second)).toBe("1")
      expect(shown(first)).toBe("0")
    })
    within(first).getByRole("button", { name: "Copy notice" }).focus()
    expect(shown(first)).toBe("1")
    expect(shown(second)).toBe("0")
    await userEvent.hover(second)
    await userEvent.click(
      within(second).getByRole("button", { name: "Copy notice" }),
    )
    expect(writeText).toHaveBeenCalledWith(`${LONG.title}\n${LONG.description}`)
    await userEvent.click(
      within(first).getByRole("button", { name: "Dismiss notice" }),
    )
    await waitFor(() =>
      expect(within(center).getAllByRole("listitem")).toHaveLength(3),
    )
    expect(within(center).queryByText(COPIED.title)).toBeNull()
    expect(
      within(center).getAllByRole("button", { name: "Dismiss notice" })[0],
    ).toHaveFocus()
    await userEvent.unhover(second)
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}
