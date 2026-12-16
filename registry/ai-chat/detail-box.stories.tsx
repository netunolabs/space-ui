import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconMessageCircle } from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import type { DateInput } from "./chat-format"
import { DetailBox } from "./detail-box"
import {
  WorkRowDuration,
  WorkRowHeader,
  WorkRowIcon,
  WorkRowObject,
  WorkRowPanel,
  WorkRowRoot,
  type WorkRowStatus,
  WorkRowTitle,
  WorkRowVerb,
} from "./work-row"

const surface = "rounded-xl p-3 ring-1 ring-border"

const comments: [string, string][] = [
  ["@ana.souza", "Loved the kit! Will it arrive before the 24th?"],
  ["@carol.mendes", "Bought it for my mom, she's going to love it"],
  ["@julia_f", "Is there a fragrance-free version?"],
  ["@bruna.lima", "Is the serum the same as in the November kit?"],
  ["@patricia.r", "A bit pricey for the size"],
  ["@mari.costa", "Such beautiful packaging!"],
  ["@lu.andrade", "Free shipping to Recife?"],
  ["@fernanda.s", "Already ordered mine, it came in 2 days"],
  ["@rafa.oliveira", "Can I swap the moisturizer for the sunscreen?"],
  ["@thais.m", "Best secret Santa gift"],
  ["@gabi.nunes", "Do you deliver to Portugal?"],
  ["@leticia.p", "Does the HOLIDAY10 coupon work on the kit?"],
  ["@camila.t", "Used it all week, my skin looks like new"],
  ["@isa.rocha", "Is it on the website or only in the app?"],
  ["@bia.santos", "How long does the serum last?"],
  ["@nat.alves", "Bought two, one for me"],
]

function CommentList({
  items,
  more,
}: {
  items: [string, string][]
  more?: number
}) {
  return (
    <ul className="grid text-[13px] leading-5 text-muted-foreground">
      {items.map(([user, text], index) => (
        <li key={`${index}-${user}`} className="flex min-w-0 gap-2 py-0.5">
          <span className="shrink-0 font-medium text-foreground">{user}</span>
          <span className="min-w-0">{text}</span>
        </li>
      ))}
      {more ? (
        <li className="py-0.5 text-xs leading-5 text-faint-foreground">
          and {more} more comments
        </li>
      ) : null}
    </ul>
  )
}

type CommentsRowProps = {
  verb: string
  object: string
  status?: WorkRowStatus
  duration?: number
  startedAt?: DateInput
  children: React.ReactNode
}

/* The box goes in the panel of an open work row, as in the conversation. */
function CommentsRow({
  verb,
  object,
  status = "done",
  duration,
  startedAt,
  children,
}: CommentsRowProps) {
  return (
    <WorkRowRoot status={status} collapsible defaultOpen>
      <WorkRowHeader>
        <WorkRowIcon icon={IconMessageCircle} />
        <WorkRowTitle title={`${verb} ${object}`}>
          <WorkRowVerb>{verb}</WorkRowVerb>{" "}
          <WorkRowObject>{object}</WorkRowObject>
        </WorkRowTitle>
        <WorkRowDuration seconds={duration} startedAt={startedAt} />
      </WorkRowHeader>
      <WorkRowPanel>{children}</WorkRowPanel>
    </WorkRowRoot>
  )
}

const meta = {
  title: "AI Chat/Work/Detail box",
  component: DetailBox,
  tags: ["autodocs"],
  args: { label: "Comments read", nested: true },
  argTypes: {
    size: {
      control: "select",
      options: ["summary", "detail", "reasoning", "delegation"],
    },
    status: { control: "select", options: ["ready", "loading", "error"] },
  },
  decorators: [
    (Story) => (
      <div className={`w-[min(784px,calc(100vw-2rem))] ${surface}`}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DetailBox>

export default meta
type Story = StoryObj<typeof meta>

const box = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=detail-box]") as HTMLElement

const scroller = (root: HTMLElement) =>
  root.querySelector<HTMLElement>(
    "[data-slot=detail-box-scroll]",
  ) as HTMLElement

const fade = (root: HTMLElement, side: "top" | "bottom") =>
  root.querySelector(`[data-slot=detail-box-fade][data-side=${side}]`)

const frames = () =>
  new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve)),
  )

const distanceToEnd = (element: HTMLElement) =>
  element.scrollHeight - element.scrollTop - element.clientHeight

/* Without overflow there is no fade, region or Tab stop. */
export const Fits: Story = {
  name: "Fits",
  render: (args) => (
    <CommentsRow verb="Read" object="3 comments on the Night routine Reel">
      <DetailBox {...args}>
        <CommentList
          items={[
            ["@ana.souza", "What's the right order, serum before moisturizer?"],
            ["@julia_f", "I use it every night, my skin has changed"],
            ["@isa.rocha", "Is it on the website or only in the app?"],
          ]}
        />
      </DetailBox>
    </CommentsRow>
  ),
  play: async ({ canvas, canvasElement }) => {
    const area = scroller(canvasElement)
    await expect(area).not.toHaveAttribute("tabindex")
    await expect(area).not.toHaveAttribute("role")
    await expect(fade(canvasElement, "top")).not.toHaveAttribute("data-shown")
    await expect(fade(canvasElement, "bottom")).not.toHaveAttribute(
      "data-shown",
    )
    await expect(canvas.queryByRole("region")).toBeNull()
  },
}

/* Scrolls from 240px: fades only the side that overflows and joins the Tab order for keyboard scrolling. */
export const Scrolls: Story = {
  name: "Scrolls with a fade above and below",
  args: { size: "summary" },
  render: (args) => (
    <CommentsRow
      verb="Read"
      object="148 comments on the Holiday Kit carousel"
      duration={9}
    >
      <DetailBox {...args}>
        <CommentList items={comments.slice(0, 14)} more={134} />
      </DetailBox>
    </CommentsRow>
  ),
  play: async ({ canvas, canvasElement }) => {
    const region = await canvas.findByRole("region", {
      name: "Comments read",
    })
    await expect(region.getBoundingClientRect().height).toBe(240)
    await expect(region).toHaveAttribute("tabindex", "0")
    await waitFor(() =>
      expect(fade(canvasElement, "bottom")).toHaveAttribute("data-shown"),
    )
    await expect(fade(canvasElement, "top")).not.toHaveAttribute("data-shown")
    await userEvent.tab()
    await userEvent.tab()
    await expect(region).toHaveFocus()
    region.scrollTop = (region.scrollHeight - region.clientHeight) / 2
    await waitFor(() =>
      expect(fade(canvasElement, "top")).toHaveAttribute("data-shown"),
    )
    await expect(fade(canvasElement, "bottom")).toHaveAttribute("data-shown")
    await expect(fade(canvasElement, "top")).toHaveAttribute(
      "aria-hidden",
      "true",
    )
    region.scrollTop = region.scrollHeight
    await waitFor(() =>
      expect(fade(canvasElement, "bottom")).not.toHaveAttribute("data-shown"),
    )
    region.scrollTop = (region.scrollHeight - region.clientHeight) / 2
    region.blur()
  },
}

function LiveComments(args: React.ComponentProps<typeof DetailBox>) {
  const [count, setCount] = React.useState(8)
  const [startedAt] = React.useState(() => Date.now() - 4000)
  React.useEffect(() => {
    if (count >= 40) return
    const id = window.setTimeout(() => setCount((value) => value + 1), 500)
    return () => window.clearTimeout(id)
  }, [count])
  const items = Array.from(
    { length: count },
    (_, index) => comments[index % comments.length] as [string, string],
  )
  return (
    <CommentsRow
      verb="Reading"
      object={`${count} comments on the Holiday Kit carousel`}
      status="running"
      startedAt={startedAt}
    >
      <DetailBox {...args}>
        <CommentList items={items} />
      </DetailBox>
    </CommentsRow>
  )
}

/* Comments arrive and the box follows the end; once scrolled up, it stops following until it is back at the end. */
export const Following: Story = {
  name: "Following the end live",
  args: { size: "summary", follow: true, label: "Comments arriving" },
  render: (args) => <LiveComments {...args} />,
  play: async ({ canvas, canvasElement }) => {
    await canvas.findByRole(
      "region",
      { name: "Comments arriving" },
      { timeout: 4000 },
    )
    const area = scroller(canvasElement)
    const rows = () => area.querySelectorAll("li").length
    const nextRow = async () => {
      const seen = rows()
      await waitFor(() => expect(rows()).toBeGreaterThan(seen), {
        timeout: 2000,
      })
      await frames()
    }
    await nextRow()
    await expect(distanceToEnd(area)).toBeLessThanOrEqual(4)
    area.scrollTop = 0
    await waitFor(() =>
      expect(fade(canvasElement, "top")).not.toHaveAttribute("data-shown"),
    )
    await nextRow()
    await expect(area.scrollTop).toBe(0)
    await expect(fade(canvasElement, "bottom")).toHaveAttribute("data-shown")
    area.scrollTop = area.scrollHeight
    await waitFor(() => expect(distanceToEnd(area)).toBeLessThanOrEqual(4))
    await nextRow()
    await expect(distanceToEnd(area)).toBeLessThanOrEqual(4)
  },
}

/* The last line arrives in the same render in which live ends, like the answer of a delegation. */
function LastComment(args: React.ComponentProps<typeof DetailBox>) {
  const [count, setCount] = React.useState(14)
  return (
    <div className="grid justify-items-start gap-2">
      <CommentsRow verb="Read" object="15 comments on the Holiday Kit Reel">
        <DetailBox {...args} follow={count < 15}>
          <CommentList items={comments.slice(0, count)} />
        </DetailBox>
      </CommentsRow>
      <button type="button" onClick={() => setCount(15)}>
        Finish
      </button>
    </div>
  )
}

/* Whoever was at the end sees what arrives along with the end of `follow`. */
export const FollowEndsWithLastLine: Story = {
  name: "Last line arrives as live ends",
  args: { size: "summary", label: "Comments arriving" },
  render: (args) => <LastComment {...args} />,
  play: async ({ canvas }) => {
    const area = await canvas.findByRole("region", {
      name: "Comments arriving",
    })
    await waitFor(() => expect(distanceToEnd(area)).toBeLessThanOrEqual(4))
    await userEvent.click(canvas.getByRole("button", { name: "Finish" }))
    await expect(area.querySelectorAll("li")).toHaveLength(15)
    await frames()
    await frames()
    await expect(distanceToEnd(area)).toBeLessThanOrEqual(4)
  },
}

/* The skeleton only appears after the delay, with a fade, and the screen reader hears "Loading". */
export const Loading: Story = {
  name: "Loading (skeleton)",
  args: { status: "loading", loadingDelay: 600 },
  render: (args) => (
    <CommentsRow
      verb="Read"
      object="148 comments on the Holiday Kit carousel"
      duration={9}
    >
      <DetailBox {...args} />
    </CommentsRow>
  ),
  play: async ({ canvas, canvasElement }) => {
    const status = canvas.getByRole("status", { name: "Loading" })
    await expect(status).not.toHaveAttribute("data-visible")
    await waitFor(() => expect(getComputedStyle(status).opacity).toBe("1"), {
      timeout: 3000,
    })
    await expect(status).toHaveAttribute("data-visible")
    await expect(getComputedStyle(status).animationName).toBe("fade")
    await expect(getComputedStyle(status).animationDuration).toBe("0.2s")
    const bars = status.querySelectorAll("[data-slot=skeleton]")
    await expect(bars).toHaveLength(3)
    await expect(bars[1]?.getBoundingClientRect().width).toBeLessThan(
      bars[0]?.getBoundingClientRect().width ?? 0,
    )
    for (const bar of bars) {
      await expect(getComputedStyle(bar).animationName).toBe("pulse")
      await expect(getComputedStyle(bar).animationDuration).toBe("2s")
    }
    await expect(canvasElement.textContent).not.toMatch(/loading/i)
  },
}

/* Measures on the page how long the skeleton waited: the layout effect runs before the timer, which starts in a useEffect. */
function TimedLoading(args: React.ComponentProps<typeof DetailBox>) {
  const ref = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    const frame = ref.current
    if (!frame) return
    const start = performance.now()
    const watch = new MutationObserver(() => {
      if (!frame.querySelector("[data-slot=detail-box-skeleton][data-visible]"))
        return
      frame.dataset.waited = String(Math.floor(performance.now() - start))
      watch.disconnect()
    })
    watch.observe(frame, { attributes: true, subtree: true })
    return () => watch.disconnect()
  }, [])
  return (
    <div ref={ref} data-testid="timed">
      <CommentsRow
        verb="Read"
        object="148 comments on the Holiday Kit carousel"
        duration={9}
      >
        <DetailBox {...args} />
      </CommentsRow>
    </div>
  )
}

/* Without `loadingDelay`, the skeleton waits the default 150 ms: a faster load doesn't flash. */
export const DefaultDelay: Story = {
  name: "Loading with the default delay (150 ms)",
  args: { status: "loading" },
  render: (args) => <TimedLoading {...args} />,
  play: async ({ canvas }) => {
    const frame = canvas.getByTestId("timed")
    await waitFor(() => expect(frame.dataset.waited).toBeDefined())
    const waited = Number(frame.dataset.waited)
    await expect(waited).toBeGreaterThanOrEqual(145)
    await expect(waited).toBeLessThan(300)
    await expect(
      canvas.getByRole("status", { name: "Loading" }),
    ).toHaveAttribute("data-visible")
  },
}

const manyComments = Array.from(
  { length: 40 },
  (_, index) => comments[index % comments.length] as [string, string],
)

/* Delegation brings another agent's rows: the limit goes up to 640px before it scrolls. */
export const DelegationCap: Story = {
  name: "Delegation limit (640px)",
  args: { size: "delegation", label: "Budget control's work" },
  render: (args) => (
    <CommentsRow verb="Read" object="40 comments on the Holiday Kit Reel">
      <DetailBox {...args}>
        <CommentList items={manyComments} />
      </DetailBox>
    </CommentsRow>
  ),
  play: async ({ canvas, canvasElement }) => {
    const region = await canvas.findByRole("region", {
      name: "Budget control's work",
    })
    await expect(getComputedStyle(region).maxHeight).toBe("640px")
    await expect(region.getBoundingClientRect().height).toBe(640)
    await expect(region.scrollHeight).toBeGreaterThan(640)
    await waitFor(() =>
      expect(fade(canvasElement, "bottom")).toHaveAttribute("data-shown"),
    )
  },
}

type RetryingCommentsProps = React.ComponentProps<typeof DetailBox> & {
  outcome: "ready" | "error"
}

function RetryingComments({ outcome, ...args }: RetryingCommentsProps) {
  const [status, setStatus] = React.useState(args.status ?? "error")
  const retry = () => {
    args.onRetry?.()
    setStatus("loading")
    window.setTimeout(setStatus, 700, outcome)
  }
  return (
    <CommentsRow
      verb="Read"
      object="148 comments on the Holiday Kit carousel"
      duration={9}
    >
      <DetailBox {...args} status={status} onRetry={retry}>
        <CommentList items={comments.slice(0, 11)} more={137} />
      </DetailBox>
    </CommentsRow>
  )
}

/* The error is announced; a retry that fails goes back to the error with focus still in the box. */
export const Failed: Story = {
  name: "Error with 'Try again'",
  args: { status: "error", size: "summary", onRetry: fn() },
  render: (args) => <RetryingComments {...args} outcome="error" />,
  play: async ({ args, canvas, canvasElement }) => {
    const message = canvas.getByRole("alert")
    await expect(message).toHaveTextContent("The details couldn't load.")
    await expect(message.parentElement).toHaveClass("text-status-danger-text")
    const retry = canvas.getByRole("button", { name: "Try again" })
    await expect(retry.getBoundingClientRect().height).toBe(28)
    await expect(retry).toHaveAttribute("data-variant", "raised")
    await expect(getComputedStyle(retry).borderTopWidth).toBe("0px")
    await userEvent.click(retry)
    await expect(args.onRetry).toHaveBeenCalledOnce()
    await expect(
      canvas.getByRole("status", { name: "Loading" }),
    ).toBeInTheDocument()
    await expect(box(canvasElement)).toHaveFocus()
    await canvas.findByRole("alert", undefined, { timeout: 2000 })
    await expect(box(canvasElement)).toHaveFocus()
    await expect(
      canvas.getByRole("button", { name: "Try again" }),
    ).toBeVisible()
    box(canvasElement).blur()
  },
}

/* "Try again" loads at once; focus goes to the box and isn't lost with the button. */
export const RetryLoads: Story = {
  name: "Try again loads",
  args: { status: "error", size: "summary", onRetry: fn() },
  render: (args) => <RetryingComments {...args} outcome="ready" />,
  play: async ({ args, canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }))
    await expect(args.onRetry).toHaveBeenCalledOnce()
    await expect(
      canvas.getByRole("status", { name: "Loading" }),
    ).toBeInTheDocument()
    await expect(box(canvasElement)).toHaveFocus()
    await canvas.findByText("@carol.mendes", undefined, { timeout: 2000 })
    await expect(box(canvasElement)).toHaveFocus()
    await expect(canvas.queryByRole("alert")).toBeNull()
    box(canvasElement).blur()
  },
}
