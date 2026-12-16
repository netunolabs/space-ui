import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { BackgroundTask, BackgroundTasksCard } from "./background-task"
import { hoverValue } from "./fixtures/css-rules"

const now = new Date("2026-12-10T14:00:00")
const secondsAgo = (seconds: number) => new Date(now.getTime() - seconds * 1000)

const stopReels = fn()
const stopExport = fn()

const frame = (width: string) => `${width} rounded-xl p-3 ring-1 ring-border`

const widths = {
  card: "w-[752px]",
  row: "w-[min(784px,calc(100vw-2rem))]",
  phone: "w-[360px]",
}

const meta = {
  title: "AI Chat/Work/Background task",
  component: BackgroundTask,
  tags: ["autodocs"],
  args: { verb: "Generating", object: "the holiday Reels video" },
  argTypes: {
    status: {
      control: "select",
      options: ["queued", "running", "waiting", "ready", "cancelled", "failed"],
    },
  },
  decorators: [
    (Story, { parameters }) => (
      <div
        className={frame(
          widths[(parameters.width as keyof typeof widths) ?? "row"],
        )}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BackgroundTask>

export default meta
type Story = StoryObj<typeof meta>

const task = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=background-task]") as HTMLElement

const mark = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=icon-box]") as HTMLElement

const live = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[aria-live=polite]") as HTMLElement

/* Canceling switches the line right away; the app moves the task to `cancelled`. */
function CancellableVideo() {
  const [cancelled, setCancelled] = React.useState(false)
  if (cancelled)
    return (
      <BackgroundTask
        status="cancelled"
        verb="Generate"
        object="the holiday Reels video"
      />
    )
  return (
    <BackgroundTask
      verb="Generating"
      object="the holiday Reels video"
      meta="about 3 min · step 2 of 3: captions"
      progress={{ value: 2, max: 3 }}
      onCancel={() => setCancelled(true)}
    />
  )
}

/* Finishes by itself after mounting: the announcement comes on the change, not on mount. */
function FinishingVideo() {
  const [ready, setReady] = React.useState(false)
  React.useEffect(() => {
    const timer = window.setTimeout(setReady, 400, true)
    return () => window.clearTimeout(timer)
  }, [])
  if (!ready)
    return (
      <BackgroundTask
        verb="Generating"
        object="the holiday Reels video"
        progress={{ value: 3, max: 3 }}
      />
    )
  return (
    <BackgroundTask
      status="ready"
      object="Holiday Reels video ready"
      meta="15 s · 1080 × 1920"
      href="#holiday-reels"
    />
  )
}

/* Queued: the clock, the reason for the wait and Cancel at the end. */
export const Queued: Story = {
  name: "Queued",
  args: {
    status: "queued",
    verb: "Queued:",
    object: "holiday Reels video",
    meta: "starts after the Serum C video",
    onCancel: fn(),
  },
  play: async ({ args, canvas, canvasElement }) => {
    await expect(task(canvasElement)).toHaveAttribute("data-status", "queued")
    await expect(
      canvasElement.querySelector("[data-slot=work-row-title]"),
    ).toHaveAttribute("title", "Queued: holiday Reels video")
    await expect(canvasElement.querySelector("[role=progressbar]")).toBeNull()
    await expect(
      canvas.getByText("starts after the Serum C video"),
    ).toHaveAttribute("title", "starts after the Serum C video")
    const cancel = canvas.getByRole("button", { name: "Cancel" })
    await userEvent.tab()
    await expect(cancel).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onCancel).toHaveBeenCalledOnce()
    cancel.blur()
  },
}

/* The bar tells screen readers the steps; the bell turns the notice on and off. */
export const Running: Story = {
  name: "Running with an estimate",
  args: {
    meta: "about 3 min · step 2 of 3: captions",
    progress: { value: 2, max: 3 },
    onCancel: fn(),
    onNotifyChange: fn(),
  },
  play: async ({ args, canvas, canvasElement }) => {
    const bar = canvas.getByRole("progressbar", {
      name: "Generating the holiday Reels video",
    })
    await expect(bar).toHaveAttribute("aria-valuenow", "2")
    await expect(bar).toHaveAttribute("aria-valuetext", "step 2 of 3")
    await expect(canvas.getByText("Generating")).toHaveAttribute("data-active")
    await expect(
      canvasElement.querySelector("[data-slot=spinner]"),
    ).toBeInTheDocument()
    const bell = canvas.getByRole("button", {
      name: "Notify me when it's ready",
    })
    await expect(bell).toHaveAttribute("aria-pressed", "false")
    await userEvent.click(bell)
    await expect(bell).toHaveAttribute("aria-pressed", "true")
    await expect(args.onNotifyChange).toHaveBeenLastCalledWith(true)
    await userEvent.unhover(bell)
    await expect(getComputedStyle(bell).backgroundColor).toBe(
      "rgba(0, 0, 0, 0)",
    )
    await userEvent.keyboard(" ")
    await expect(bell).toHaveAttribute("aria-pressed", "false")
    await expect(args.onNotifyChange).toHaveBeenLastCalledWith(false)
    await userEvent.tab()
    await expect(canvas.getByRole("button", { name: "Cancel" })).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onCancel).toHaveBeenCalledOnce()
    canvas.getByRole("button", { name: "Cancel" }).blur()
  },
}

/* Waits for a set time: the clock, the whole sentence in the verb's tone and the link beside it. */
export const Waiting: Story = {
  name: "Waiting until a set time",
  args: {
    status: "waiting",
    verb: "I'll check the CPA tomorrow at 9:00, after 24 h of data",
    object: undefined,
    link: { href: "#scheduled", label: "View scheduled" },
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(task(canvasElement)).toHaveAttribute("data-status", "waiting")
    const link = canvas.getByRole("link", { name: "View scheduled" })
    await expect(link).not.toHaveAttribute("target")
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(canvas.getByText(/^I'll check the CPA/)).not.toHaveAttribute(
      "data-active",
    )
    await userEvent.tab()
    await expect(link).toHaveFocus()
    link.blur()
  },
}

/* Ready: the whole line becomes the link to the result and screen readers hear the change. */
export const Ready: Story = {
  name: "Ready (becomes a link)",
  render: () => <FinishingVideo />,
  play: async ({ canvas, canvasElement }) => {
    await expect(live(canvasElement)).toHaveTextContent("")
    const link = await canvas.findByRole(
      "link",
      { name: "Holiday Reels video ready" },
      { timeout: 2000 },
    )
    await expect(link).toHaveAttribute("href", "#holiday-reels")
    await expect(mark(canvasElement)).toHaveAttribute("data-tone", "success")
    await expect(canvasElement.querySelector("[role=progressbar]")).toBeNull()
    await waitFor(() =>
      expect(live(canvasElement)).toHaveTextContent(
        "Holiday Reels video ready",
      ),
    )
    await userEvent.tab()
    await expect(link).toHaveFocus()
    link.blur()
  },
}

/* Canceling switches the line, keeps the focus on it and tells screen readers. */
export const Cancelled: Story = {
  name: "Canceled",
  render: () => <CancellableVideo />,
  play: async ({ canvas, canvasElement }) => {
    await expect(live(canvasElement)).toHaveTextContent("")
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }))
    await waitFor(() =>
      expect(task(canvasElement)).toHaveAttribute("data-status", "cancelled"),
    )
    await expect(task(canvasElement)).toHaveFocus()
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(canvas.queryByRole("progressbar")).toBeNull()
    await expect(
      canvasElement.querySelector("[data-slot=work-row-header]"),
    ).toHaveAttribute("data-tone", "finished")
    await expect(canvas.getByText("canceled")).toBeVisible()
    await waitFor(() =>
      expect(live(canvasElement)).toHaveTextContent(
        "Generate the holiday Reels video, canceled",
      ),
    )
    task(canvasElement).blur()
  },
}

/* Try again puts the task back in the queue; the focus stays on the line and isn't lost with the button. */
function RetryingVideo(props: React.ComponentProps<typeof BackgroundTask>) {
  const [retried, setRetried] = React.useState(false)
  if (retried)
    return (
      <BackgroundTask
        ref={props.ref}
        status="queued"
        verb="Queued:"
        object="holiday Reels video"
      />
    )
  return (
    <BackgroundTask
      {...props}
      onRetry={() => {
        props.onRetry?.()
        setRetried(true)
      }}
    />
  )
}

const failedArgs = {
  status: "failed",
  verb: "Generate",
  meta: "the chosen song has no license for ads",
} as const

/* Failed: the X and the word in red, the reason and Try again. */
export const Failed: Story = {
  name: "Failed",
  args: { ...failedArgs, onRetry: fn(), onCancel: fn() },
  play: async ({ args, canvas, canvasElement }) => {
    await expect(mark(canvasElement)).toHaveAttribute("data-tone", "danger")
    await expect(canvas.getByText("failed")).toHaveClass(
      "text-status-danger-text",
    )
    await expect(canvas.queryByRole("button", { name: "Cancel" })).toBeNull()
    const retry = canvas.getByRole("button", { name: "Try again" })
    await expect(retry.getBoundingClientRect().height).toBe(24)
    await userEvent.tab()
    await expect(retry).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onRetry).toHaveBeenCalledOnce()
    retry.blur()
  },
}

export const RetryKeepsFocus: Story = {
  name: "Try again goes back to the queue",
  args: { ...failedArgs, onRetry: fn() },
  render: (args) => <RetryingVideo {...args} />,
  play: async ({ args, canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }))
    await expect(args.onRetry).toHaveBeenCalledOnce()
    await waitFor(() =>
      expect(task(canvasElement)).toHaveAttribute("data-status", "queued"),
    )
    await expect(task(canvasElement)).toHaveFocus()
    await expect(canvas.queryByRole("button")).toBeNull()
    task(canvasElement).blur()
  },
}

const appRef = React.createRef<HTMLDivElement>()

/* An app `ref` goes along with the task's own: the focus still returns to the line after Try again. */
export const RetryWithAppRef: Story = {
  name: "Try again with an app ref",
  args: { ...failedArgs, onRetry: fn() },
  render: (args) => <RetryingVideo {...args} ref={appRef} />,
  play: async ({ canvas, canvasElement }) => {
    await expect(appRef.current).toBe(task(canvasElement))
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }))
    await waitFor(() =>
      expect(task(canvasElement)).toHaveAttribute("data-status", "queued"),
    )
    await expect(task(canvasElement)).toHaveFocus()
    task(canvasElement).blur()
  },
}

const indicatorOf = (bar: HTMLElement) =>
  bar.querySelector<HTMLElement>(
    "[data-slot=progress-indicator]",
  ) as HTMLElement

/* Without the step, the bar runs indeterminate, side to side in 1.5 s, and screen readers hear "in progress". */
export const RunningIndeterminate: Story = {
  name: "Running without an estimate",
  args: { progress: {} },
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", {
      name: "Generating the holiday Reels video",
    })
    await expect(bar).not.toHaveAttribute("aria-valuenow")
    await expect(bar).toHaveAttribute("aria-valuetext", "in progress")
    const sweep = getComputedStyle(indicatorOf(bar))
    await expect(sweep.animationName).toBe("sweep")
    await expect(sweep.animationDuration).toBe("1.5s")
    await expect(sweep.animationIterationCount).toBe("infinite")
  },
}

/* With reduced motion the sweep stops: the bar sits still at half, and the ARIA stays the same. */
export const RunningIndeterminateReduced: Story = {
  name: "Running without an estimate, with reduced motion",
  args: { progress: {} },
  decorators: [
    (Story) => (
      <div data-motion="reduce">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const bar = canvas.getByRole("progressbar", {
      name: "Generating the holiday Reels video",
    })
    await expect(bar).toHaveAttribute("aria-valuetext", "in progress")
    const fill = indicatorOf(bar)
    await expect(getComputedStyle(fill).animationName).toBe("none")
    const track = fill.parentElement as HTMLElement
    await expect(fill.getBoundingClientRect().width).toBeCloseTo(
      track.getBoundingClientRect().width / 2,
      0,
    )
    await expect(canvas.getByText("Generating")).toHaveAttribute("data-active")
    await expect(
      getComputedStyle(canvas.getByText("Generating")).animationName,
    ).toBe("none")
  },
}

const channels = [
  { value: "app", label: "No app" },
  { value: "phone", label: "On a phone" },
  { value: "email", label: "By email" },
]

/* With channels, the bell opens a checkbox menu; with any channel on, the bell rings. */
export const NotifyChannels: Story = {
  name: "Notify me, with channels",
  args: {
    meta: "about 3 min · step 2 of 3: captions",
    progress: { value: 2, max: 3 },
    onCancel: fn(),
    notifyMenu: { channels, defaultValue: ["app"], onValueChange: fn() },
  },
  play: async ({ args, canvas, canvasElement }) => {
    const bell = canvas.getByRole("button", {
      name: "Notify me when it's ready",
    })
    await expect(bell).not.toHaveAttribute("aria-pressed")
    await expect(
      bell.querySelector("svg")?.classList.contains("tabler-icon-bell-ringing"),
    ).toBe(true)
    await userEvent.click(bell)
    const page = within(canvasElement.ownerDocument.body)
    const phone = await page.findByRole("menuitemcheckbox", {
      name: "On a phone",
    })
    await expect(
      page.getByRole("menuitemcheckbox", { name: "No app" }),
    ).toHaveAttribute("aria-checked", "true")
    await userEvent.click(phone)
    await expect(args.notifyMenu?.onValueChange).toHaveBeenLastCalledWith([
      "app",
      "phone",
    ])
    await expect(phone).toHaveAttribute("aria-checked", "true")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(bell).toHaveFocus())
    await userEvent.keyboard("{Enter}")
    await expect(
      await page.findByRole("menuitemcheckbox", { name: "By email" }),
    ).toHaveAttribute("aria-checked", "false")
  },
}

/* In the card above the composer, each task has its time and a Stop with its name. */
export const Card: Story = {
  name: "In the card above the composer",
  parameters: { width: "card" },
  render: () => (
    <BackgroundTasksCard
      now={now}
      tasks={[
        {
          id: "reels",
          text: "Generating the holiday Reels video",
          startedAt: secondsAgo(114),
          onStop: stopReels,
        },
        {
          id: "export",
          text: "Data export: November report as a spreadsheet",
          agent: { hue: "mars" },
          startedAt: secondsAgo(56),
          onStop: stopExport,
        },
      ]}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    stopReels.mockClear()
    stopExport.mockClear()
    const card = canvasElement.querySelector(
      "[data-slot=background-tasks-card]",
    ) as HTMLElement
    await expect(card).toHaveTextContent(/^In the background2/)
    const rows = within(card).getAllByRole("listitem")
    await expect(rows).toHaveLength(2)
    await expect(rows[0]).toHaveTextContent(/1\smin\s54\ss/)
    await expect(rows[1]).toHaveTextContent(/56\ss/)
    await userEvent.click(
      canvas.getByRole("button", {
        name: "Stop: Generating the holiday Reels video",
      }),
    )
    await expect(stopReels).toHaveBeenCalledOnce()
    await userEvent.click(
      canvas.getByRole("button", {
        name: "Stop: Data export: November report as a spreadsheet",
      }),
    )
    await expect(stopExport).toHaveBeenCalledOnce()
    const stop = canvas.getByRole("button", {
      name: "Stop: Generating the holiday Reels video",
    })
    await expect(getComputedStyle(stop).fontSize).toBe("12px")
    await expect(getComputedStyle(stop).textDecorationLine).toBe("none")
    await expect(hoverValue(stop, "text-decoration-line")).toBe("underline")
    await expect(hoverValue(stop, "color")).toMatch(/status-danger/)
    ;(document.activeElement as HTMLElement).blur()
  },
}

/* At 360px the task text truncates and the time and Stop stay whole. */
export const CardMobile: Story = {
  name: "Card on a phone",
  parameters: { width: "phone" },
  render: () => (
    <BackgroundTasksCard
      now={now}
      tasks={[
        {
          id: "reels",
          text: "Generating the holiday Reels video",
          startedAt: secondsAgo(114),
          onStop: fn(),
        },
        {
          id: "export",
          text: "Data export: November report as a spreadsheet",
          agent: { hue: "mars" },
          startedAt: secondsAgo(56),
          onStop: fn(),
        },
      ]}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const rows = canvas.getAllByRole("listitem")
    for (const row of rows) {
      await expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth)
    }
    const stops = canvas.getAllByRole("button", { name: /^Stop: / })
    await expect(stops).toHaveLength(2)
    for (const stop of stops) {
      await expect(stop.getBoundingClientRect().height).toBe(24)
    }
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
      canvasElement.clientWidth + 1,
    )
  },
}

const STOPPABLE = [
  {
    id: "reels",
    text: "Generating the holiday Reels video",
    startedAt: secondsAgo(114),
  },
  {
    id: "export",
    text: "Data export: November report as a spreadsheet",
    agent: { hue: "mars" as const },
    startedAt: secondsAgo(56),
  },
  {
    id: "replies",
    text: "Community manager: answering 18 questions from the question box",
    agent: { hue: "uranus" as const },
    startedAt: secondsAgo(12),
  },
]

function StoppableCard({ moveFocus }: { moveFocus?: boolean }) {
  const [tasks, setTasks] = React.useState(STOPPABLE)
  const composer = React.useRef<HTMLInputElement>(null)
  React.useLayoutEffect(() => {
    if (moveFocus && tasks.length < STOPPABLE.length) composer.current?.focus()
  }, [moveFocus, tasks.length])
  return (
    <div className="grid gap-2">
      <BackgroundTasksCard
        now={now}
        tasks={tasks.map((task) => ({
          ...task,
          onStop: () =>
            setTasks((current) => current.filter(({ id }) => id !== task.id)),
        }))}
      />
      <input
        ref={composer}
        aria-label="Message"
        className="h-9 rounded-md px-2 ring-1 ring-border"
      />
    </div>
  )
}

const stopOf = (text: string) => ({ name: `Stop: ${text}` })

/* A row that leaves with the focus hands it to the next Stop and, on the last one, to the previous. */
export const CardStopFocus: Story = {
  name: "Card: Stop moves the focus to the neighboring row",
  parameters: { width: "card" },
  render: () => <StoppableCard />,
  play: async ({ canvas }) => {
    canvas.getByRole("button", stopOf(STOPPABLE[1].text)).focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(
        canvas.getByRole("button", stopOf(STOPPABLE[2].text)),
      ).toHaveFocus(),
    )
    await expect(canvas.getAllByRole("listitem")).toHaveLength(2)
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(
        canvas.getByRole("button", stopOf(STOPPABLE[0].text)),
      ).toHaveFocus(),
    )
    await expect(canvas.getAllByRole("listitem")).toHaveLength(1)
    ;(document.activeElement as HTMLElement).blur()
  },
}

/* An app that moves the focus after the row leaves is in charge of it: the card only acts with the focus on the body. */
export const CardStopFocusByApp: Story = {
  name: "Card: focus moved by the app stays where it was put",
  parameters: { width: "card" },
  render: () => <StoppableCard moveFocus />,
  play: async ({ canvas }) => {
    canvas.getByRole("button", stopOf(STOPPABLE[0].text)).focus()
    await userEvent.keyboard("{Enter}")
    await expect(canvas.getAllByRole("listitem")).toHaveLength(2)
    /* The card decides in a microtask scheduled on commit; this one joins the queue after it. */
    await new Promise<void>((resolve) => queueMicrotask(resolve))
    await expect(canvas.getByRole("textbox", { name: "Message" })).toHaveFocus()
    ;(document.activeElement as HTMLElement).blur()
  },
}
