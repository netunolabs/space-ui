import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconArrowDown,
  IconCheck,
  IconChevronRight,
  IconDots,
  IconPlayerPlay,
  IconRefresh,
  IconThumbDown,
  IconThumbUp,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"
import { expect, fn, spyOn, userEvent, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"

import { ShineIcon, ShineText } from "./activity-motion"
import { formatDayTime } from "./chat-format"
import { ChatProse, ChatProseLink, ChatProseTable } from "./chat-prose"
import { ChatTime, Duration } from "./chat-time"
import { CopyAction, IconAction } from "./icon-action"
import { LiveAnnouncer } from "./live-announcer"
import {
  type RenderMarkdown,
  repairMarkdown,
  StreamingText,
  splitMarkdown,
  useFollowEnd,
} from "./streaming-text"

const LEGENDS = `Here are the 3 captions:

1. **Warm:** The holidays are about caring for the people we love. The Lumi Holiday Kit comes with moisturizer, serum and room for a note from you.
2. **Direct:** Lumi Holiday Kit: 3 products, 1 present ready to give. Free shipping until Dec 18.
3. **Playful:** Secret Santa solved in 1 click. The Holiday Kit comes already wrapped.`

const HASHTAGS =
  "For the hashtags, I suggest `#LumiHolidayKit`, `#HolidayGift` and `#SkincareBrazil`."

const at = (iso: string) => formatDayTime(`2026-12-${iso}:00-03:00`)

const TABLE = `I compared the 3 options:

| Option | Characters | Best time |
| --- | ---: | --- |
| Warm | 113 | ${at("10T19:00")} |
| Direct | 71 | ${at("11T12:00")} |
| Playful | 67 | ${at("12T18:00")} |`

const FULL = `${LEGENDS}\n\n${TABLE}\n\n${HASHTAGS} The kit details are on the [Holiday Kit page](https://example.com/holiday-kit). Do you want me to build the post preview with option 1?`

const upTo = (text: string, end: string) => text.indexOf(end) + end.length

const INLINE =
  /(\*\*[^*\n]+\*\*|`[^`\n]+`|\*[^*\s][^*\n]*\*|\[[^\]\n]+\]\([^)\s]+\))/

function inlinePart(part: string, key: number): React.ReactNode {
  if (/^\*\*.+\*\*$/.test(part))
    return <strong key={key}>{part.slice(2, -2)}</strong>
  if (/^`.+`$/.test(part)) return <code key={key}>{part.slice(1, -1)}</code>
  if (/^\*.+\*$/.test(part)) return <em key={key}>{part.slice(1, -1)}</em>
  const link = part.match(/^\[(.+)\]\((.+)\)$/)
  if (!link) return part
  return (
    <ChatProseLink key={key} href={link[2]}>
      {link[1]}
    </ChatProseLink>
  )
}

function inline(text: string) {
  let offset = 0
  return text.split(INLINE).map((part) => {
    const node = inlinePart(part, offset)
    offset += part.length
    return node
  })
}

type Line = { text: string; at: number }

type Kind = "ol" | "ul" | "table" | "p"

type Group = { kind: Kind; lines: Line[] }

const kindOf = (text: string): Kind => {
  if (/^\d+[.)]\s/.test(text)) return "ol"
  if (/^[-*+]\s/.test(text)) return "ul"
  return text.startsWith("|") ? "table" : "p"
}

/* The line's position in the block is the key: a growing line doesn't remount. A blank line between
   items and an indented line continue the list. */
function groupsOf(markdown: string) {
  const groups: Group[] = []
  let at = 0
  let gap = false
  for (const raw of markdown.split("\n")) {
    const line = { text: raw.trim(), at }
    at += raw.length + 1
    if (!line.text) {
      gap = true
      continue
    }
    const last = groups.at(-1)
    const kind = kindOf(line.text)
    const list = last?.kind === "ol" || last?.kind === "ul"
    const item = last?.lines.at(-1)
    if (item && list && /^\s{2,}/.test(raw)) item.text += ` ${line.text}`
    else if (last && kind === last.kind && (list || !gap)) last.lines.push(line)
    else groups.push({ kind, lines: [line] })
    gap = false
  }
  return groups
}

const cellsOf = (row: string) =>
  row
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((cell) => cell.trim())

function table([head, delimiter, ...rows]: Line[]) {
  const aligns = cellsOf(delimiter.text)
  const columns = cellsOf(head.text).map((title, position) => ({
    title,
    id: `column-${position}`,
    align: aligns[position]?.endsWith(":") ? ("right" as const) : undefined,
  }))
  return (
    <ChatProseTable variant="framed" label="Table: the 3 caption options">
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column.id} align={column.align}>
              {inline(column.title)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const cells = cellsOf(row.text)
          return (
            <tr key={row.at}>
              {columns.map((column, position) => (
                <td key={column.id} align={column.align}>
                  {inline(cells[position] ?? "")}
                </td>
              ))}
            </tr>
          )
        })}
      </tbody>
    </ChatProseTable>
  )
}

function renderGroup({ kind, lines }: Group) {
  const key = lines[0].at
  const items = (marker: RegExp) =>
    lines.map((line) => (
      <li key={line.at}>{inline(line.text.replace(marker, ""))}</li>
    ))
  if (kind === "ol")
    return (
      <ol key={key} start={Number.parseInt(lines[0].text, 10)}>
        {items(/^\d+[.)]\s+/)}
      </ol>
    )
  if (kind === "ul") return <ul key={key}>{items(/^[-*+]\s+/)}</ul>
  if (kind === "table" && /^[\s|:-]+$/.test(lines[1]?.text ?? ""))
    return <React.Fragment key={key}>{table(lines)}</React.Fragment>
  return <p key={key}>{inline(lines.map((line) => line.text).join(" "))}</p>
}

/* The story's minimal renderer; the app passes react-markdown with GFM. */
const renderMarkdown: RenderMarkdown = (markdown) =>
  groupsOf(markdown).map(renderGroup)

type StreamOptions = {
  stopAt?: number
  step?: number
  every?: number
  paused?: boolean
}

/* Releases the text in chunks, like the model, up to `stopAt`. */
function useStream(
  full: string,
  { stopAt = full.length, step = 9, every = 30, paused }: StreamOptions = {},
) {
  const [length, setLength] = React.useState(0)
  const [startedAt, setStartedAt] = React.useState(() => Date.now())
  React.useEffect(() => {
    if (paused || length >= stopAt) return
    const timer = window.setTimeout(
      () => setLength((current) => Math.min(stopAt, current + step)),
      every,
    )
    return () => window.clearTimeout(timer)
  }, [length, stopAt, step, every, paused])
  const restart = () => {
    setLength(0)
    setStartedAt(Date.now())
  }
  return {
    text: full.slice(0, length),
    streaming: length < full.length,
    startedAt,
    restart,
  }
}

const frame = "rounded-xl bg-background ring-1 ring-border"

function Bubble({ children }: { children: React.ReactNode }) {
  return (
    <p className="ml-auto w-fit max-w-[75%] rounded-[14px] bg-surface-recessed px-3.5 py-[9px] text-sm leading-[22px]">
      {children}
    </p>
  )
}

function TurnHeader({
  streaming,
  seconds,
  startedAt,
}: {
  streaming: boolean
  seconds?: number
  startedAt?: number
}) {
  const elapsed =
    seconds ?? Math.max(1, Math.round((Date.now() - (startedAt ?? 0)) / 1000))
  if (streaming)
    return (
      <p className="flex min-h-7 items-center px-2 text-sm text-faint-foreground">
        <ShineText>
          Working for <Duration seconds={elapsed} />
        </ShineText>
      </p>
    )
  return (
    <button
      type="button"
      aria-expanded="false"
      className="flex min-h-7 w-fit items-center gap-0.5 rounded-lg px-2 text-sm text-faint-foreground outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ring"
    >
      Worked for <Duration seconds={elapsed} />
      <IconChevronRight aria-hidden="true" stroke={1.75} className="size-3.5" />
    </button>
  )
}

function Actions({ text }: { text: string }) {
  return (
    <div className="mt-0.5 flex items-center px-0.5">
      <CopyAction text={text} announcement="Reply copied" />
      <IconAction label="Try again" icon={IconRefresh} />
      <IconAction label="Good reply" icon={IconThumbUp} />
      <IconAction label="Bad reply" icon={IconThumbDown} />
      <IconAction label="More actions" icon={IconDots} />
      <ChatTime date="2026-12-10T14:32:00-03:00" className="ml-1.5" />
    </div>
  )
}

type TurnProps = {
  text: string
  streaming: boolean
  render: RenderMarkdown
  seconds?: number
  startedAt?: number
  ask?: string
}

/* Stands in for the agent's message, the turn summary and the working indicator. */
function Turn({ text, streaming, render, seconds, startedAt, ask }: TurnProps) {
  return (
    <div className="grid gap-3.5">
      {ask && <Bubble>{ask}</Bubble>}
      <article aria-busy={streaming || undefined} className="grid gap-1">
        <h4 className="sr-only">Community manager said</h4>
        <TurnHeader
          streaming={streaming}
          seconds={seconds}
          startedAt={startedAt}
        />
        <ChatProse className="-mt-1.5 px-2">
          <StreamingText
            text={text}
            streaming={streaming}
            renderMarkdown={render}
          />
        </ChatProse>
        {!streaming && <Actions text={text} />}
      </article>
      {streaming && (
        <p className="flex min-h-7 items-center px-2 text-sm text-muted-foreground">
          <ShineText>Working…</ShineText>
        </p>
      )}
    </div>
  )
}

const ASK = "Create 3 captions for the Holiday Kit"

const meta = {
  title: "AI Chat/States/Streaming text",
  component: StreamingText,
  tags: ["autodocs"],
  args: { text: LEGENDS, streaming: true, renderMarkdown: fn(renderMarkdown) },
  decorators: [
    (Story, { parameters }) => (
      <div
        className={parameters.bare ? undefined : cn(frame, "p-4")}
        style={{ width: `min(${parameters.width ?? 792}px, 100vw - 2rem)` }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof StreamingText>

export default meta
type Story = StoryObj<typeof meta>

const calls = (spy: unknown, markdown: string) =>
  (spy as ReturnType<typeof fn>).mock.calls.filter(([md]) => md === markdown)
    .length

/* No cursor and no fade per token: the sign of life is the shine of the turn and of "Working…". */
export const Writing: Story = {
  name: "Writing block by block",
  render: function Render(args) {
    const stream = useStream(LEGENDS, { stopAt: upTo(LEGENDS, "1 pres") })
    return (
      <Turn
        ask={ASK}
        text={stream.text}
        streaming
        render={args.renderMarkdown}
        seconds={12}
      />
    )
  },
  play: async ({ args, canvas, canvasElement }) => {
    await waitFor(() => expect(canvas.getByText(/1 pres$/)).toBeVisible())
    await expect(canvas.getAllByRole("listitem")).toHaveLength(2)
    await expect(calls(args.renderMarkdown, "Here are the 3 captions:")).toBe(1)
    const prose = canvasElement.querySelector("[data-slot=chat-prose]")
    await expect(prose?.querySelector("[aria-live]")).toBeNull()
    await expect(canvasElement.querySelector(".animate-blink")).toBeNull()
    await expect(prose?.textContent).not.toContain("**")
    await expect(canvas.getByRole("article")).toHaveAttribute("aria-busy")
  },
}

const RAW_BOLD = "3. **Playful:** Secret Santa solved in **1 cli"
const RAW_LINK =
  "The details are on the [Holiday Kit page](https://example.com/holiday-ki"

function Repair({ raw, render }: { raw: string; render: RenderMarkdown }) {
  return (
    <>
      <p className="rounded-[10px] bg-surface-recessed px-2.5 py-2 font-mono text-xs leading-[18px] tracking-normal break-words whitespace-pre-wrap text-muted-foreground">
        {raw}
      </p>
      <ChatProse data-testid="repaired" className="px-2 pt-1.5">
        <StreamingText text={raw} streaming renderMarkdown={render} />
      </ChatProse>
    </>
  )
}

export const Repaired: Story = {
  name: "Incomplete markdown repaired",
  render: (args) => (
    <>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] items-start gap-x-4 gap-y-2">
        <h4 className="px-2 text-xs text-muted-foreground">
          Received from the model so far
        </h4>
        <h4 className="px-2 text-xs text-muted-foreground">
          Shown on the screen
        </h4>
        <Repair raw={RAW_BOLD} render={args.renderMarkdown} />
        <Repair raw={RAW_LINK} render={args.renderMarkdown} />
      </div>
      <p className="mt-3 flex items-center gap-1.5 px-2 text-xs text-muted-foreground">
        <IconCheck
          aria-hidden="true"
          stroke={1.75}
          className="size-3 text-status-success-text"
        />
        Open bold is closed right away; a half link becomes text until the URL
        ends.
      </p>
    </>
  ),
  play: async ({ canvas }) => {
    const [bold, link] = canvas.getAllByTestId("repaired")
    await expect(bold.querySelector("ol")).toHaveAttribute("start", "3")
    await expect(bold.querySelectorAll("strong")[1]).toHaveTextContent("1 cli")
    await expect(bold.textContent).not.toContain("*")
    await expect(link).toHaveTextContent(
      "The details are on the Holiday Kit page",
    )
    await expect(link.querySelector("a")).toBeNull()
    await expect(repairMarkdown("Use `meta_api")).toBe("Use `meta_api`")
    await expect(repairMarkdown("Text *em")).toBe("Text *em*")
    await expect(repairMarkdown("error meta_api 503")).toBe(
      "error meta_api 503",
    )
    await expect(repairMarkdown("1. Warm\n2.")).toBe("1. Warm")
    await expect(repairMarkdown("```ts\nconst a = **b")).toBe(
      "```ts\nconst a = **b",
    )
    await expect(repairMarkdown("The cost was 2 * 3")).toBe(
      "The cost was 2 * 3",
    )
    await expect(repairMarkdown("**Warm:** The holidays are **car")).toBe(
      "**Warm:** The holidays are **car**",
    )
  },
}

const STOP_AT = upTo(LEGENDS, "3. **Playf")
const FINE_PRINT = "Holiday Kit for $149*\n\n*Free shipping over $199"

/* Stopping midway keeps the tail repaired, and so does one reopened from history; a complete reply goes as it is. */
export const Stopped: Story = {
  name: "Interrupted reply",
  render: function Render(args) {
    const [stopped, setStopped] = React.useState(false)
    const cut = LEGENDS.slice(0, STOP_AT)
    return (
      <div className="grid gap-4">
        <ChatProse data-testid="live" className="px-2">
          <StreamingText
            text={cut}
            streaming={!stopped}
            stopped={stopped}
            renderMarkdown={args.renderMarkdown}
          />
        </ChatProse>
        <Button
          variant="raised"
          size="compact"
          className="w-fit"
          onClick={() => setStopped(true)}
        >
          Stop
        </Button>
        <ChatProse data-testid="history" className="px-2">
          <StreamingText
            text={cut}
            stopped
            renderMarkdown={args.renderMarkdown}
          />
        </ChatProse>
        <ChatProse data-testid="complete" className="px-2">
          <StreamingText
            text={FINE_PRINT}
            renderMarkdown={args.renderMarkdown}
          />
        </ChatProse>
      </div>
    )
  },
  play: async ({ canvas }) => {
    const live = canvas.getByTestId("live")
    const lastBold = (node: HTMLElement) =>
      [...node.querySelectorAll("strong")].at(-1)
    await expect(lastBold(live)).toHaveTextContent("Playf")
    const stop = canvas.getByRole("button", { name: "Stop" })
    await userEvent.click(stop)
    await expect(lastBold(live)).toHaveTextContent("Playf")
    await expect(live.textContent).not.toContain("*")
    const history = canvas.getByTestId("history")
    await expect(lastBold(history)).toHaveTextContent("Playf")
    await expect(history.textContent).not.toContain("*")
    const complete = canvas.getByTestId("complete")
    await expect(complete).toHaveTextContent("Holiday Kit for $149*")
    await expect(complete).toHaveTextContent("*Free shipping over $199")
    await expect(complete.querySelector("em")).toBeNull()
    stop.blur()
  },
}

const TABLE_CUT = upTo(TABLE, "| Playful | 6")

const LOOSE =
  "1. Warm\n\n2. Direct\n\n   Free shipping until Dec 18.\n\n3. Playful\n\nEnd.\n"

const REFERENCED =
  "See the [kit page][kit].\n\nMore.\n\n[kit]: https://example.com/holiday-kit\n"

/* The new line comes in with what has arrived; before the dashes row, the header is already a table. */
export const Growing: Story = {
  name: "List or table growing",
  render: function Render(args) {
    const stream = useStream(TABLE, { stopAt: TABLE_CUT })
    return (
      <Turn
        text={stream.text}
        streaming
        render={args.renderMarkdown}
        seconds={21}
      />
    )
  },
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() => expect(canvas.getAllByRole("row")).toHaveLength(4))
    const last = canvas.getAllByRole("row")[3]
    await waitFor(() =>
      expect(Array.from(last.children).map((cell) => cell.textContent)).toEqual(
        ["Playful", "6", ""],
      ),
    )
    const header = canvas.getByRole("columnheader", { name: "Characters" })
    await expect(header).toBeVisible()
    const box = canvasElement.querySelector<HTMLElement>(
      "[data-chat-prose=table]",
    )
    await expect(box).toHaveAttribute("data-variant", "framed")
    await expect(getComputedStyle(box as HTMLElement).borderRadius).toBe("10px")
    const table = box?.querySelector("table") as HTMLTableElement
    await expect(table.getBoundingClientRect().width).toBe(
      box?.getBoundingClientRect().width,
    )
    const cell = getComputedStyle(last.children[0])
    await expect(cell.fontSize).toBe("13px")
    await expect([cell.borderLeftWidth, cell.borderTopWidth]).toEqual([
      "0px",
      "1px",
    ])
    await expect(getComputedStyle(header).borderTopWidth).toBe("0px")
    await expect(getComputedStyle(header).textAlign).toBe("right")
    const prose = canvasElement.querySelector("[data-slot=chat-prose]")
    await expect(prose?.textContent).not.toContain("|")
    await expect(repairMarkdown("| Option | Characters |")).toBe(
      "| Option | Characters |\n| --- | --- |",
    )
    await expect(repairMarkdown("| Option | Characters |\n| --- | -")).toBe(
      "| Option | Characters |\n| --- | - |",
    )
    const loose = splitMarkdown(LOOSE)
    await expect(loose.settled.map((chunk) => chunk.markdown)).toEqual([
      LOOSE.slice(0, LOOSE.indexOf("\n\nEnd")),
    ])
    await expect(loose.tail.markdown).toBe("End.\n")
    await expect(
      splitMarkdown("1. Warm\n\n- Direct\n").settled.map(
        (chunk) => chunk.markdown,
      ),
    ).toEqual(["1. Warm"])
    await expect(splitMarkdown(REFERENCED).settled).toEqual([])
  },
}

const DONE_TEXT = `${LEGENDS}\n\n${HASHTAGS}`

/* The turn collapses into "Worked for" and the action bar only shows at the end. */
export const Finished: Story = {
  name: "Finished (actions show)",
  render: function Render(args) {
    const stream = useStream(DONE_TEXT, { step: 14 })
    return (
      <Turn
        ask={ASK}
        text={stream.text}
        streaming={stream.streaming}
        render={args.renderMarkdown}
        seconds={stream.streaming ? 12 : 38}
      />
    )
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: "Copy" })).toBeNull()
    const copy = await canvas.findByRole(
      "button",
      { name: "Copy" },
      { timeout: 4000 },
    )
    await expect(canvas.queryByText("Working…")).toBeNull()
    await expect(
      canvas.getByRole("button", { name: /Worked for 38/ }),
    ).toBeVisible()
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3)
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    await userEvent.click(copy)
    await expect(write).toHaveBeenCalledWith(DONE_TEXT)
    await waitFor(() => expect(copy).toHaveAccessibleName("Copied"))
    write.mockRestore()
    copy.blur()
    await userEvent.unhover(copy)
    await waitFor(
      () => expect(copy).toHaveAttribute("data-copy-state", "idle"),
      { timeout: 3000 },
    )
  },
}

function JumpToEnd({
  streaming,
  onClick,
}: {
  streaming: boolean
  onClick: () => void
}) {
  return (
    <Button
      variant="outline"
      size="icon-sm"
      aria-label={
        streaming
          ? "Go to the end. The agent is still writing."
          : "Go to the end"
      }
      onClick={onClick}
      className="absolute bottom-3.5 left-1/2 -translate-x-1/2 rounded-full border-0 bg-background shadow-control hover:bg-accent"
    >
      {streaming ? (
        <ShineIcon icon={IconArrowDown} />
      ) : (
        <IconArrowDown aria-hidden="true" stroke={1.75} />
      )}
    </Button>
  )
}

type LiveProps = {
  text: string
  stopAt?: number
  step?: number
  height: string
  render: RenderMarkdown
  replay?: boolean
  seconds?: number
}

function useSeen<T extends HTMLElement>() {
  const [node, setNode] = React.useState<T | null>(null)
  const [seen, setSeen] = React.useState(false)
  React.useEffect(() => {
    if (!node || seen) return
    const watch = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) setSeen(true)
    })
    watch.observe(node)
    return () => watch.disconnect()
  }, [node, seen])
  return [setNode, seen] as const
}

/* The scrolling view, in place of the conversation column; the announcer reads the first sentence at the end. */
function LiveConversation({
  text,
  stopAt,
  step,
  height,
  render,
  replay,
  seconds,
}: LiveProps) {
  const [frameRef, seen] = useSeen<HTMLDivElement>()
  const stream = useStream(text, { stopAt, step, every: 40, paused: !seen })
  const follow = useFollowEnd<HTMLDivElement>()
  const viewport = React.useRef<HTMLDivElement | null>(null)
  const jump = () => {
    follow.scrollToEnd()
    viewport.current?.focus({ preventScroll: true })
  }
  return (
    <LiveAnnouncer
      agentName="Community manager"
      status={stream.streaming ? "working" : "done"}
      reply={stream.text}
    >
      {replay && (
        <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          <Button variant="outline" size="sm" onClick={stream.restart}>
            <IconPlayerPlay aria-hidden="true" stroke={1.75} />
            Play
          </Button>
          <span className="text-xs text-muted-foreground">
            Starts on its own when it shows on the screen.
          </span>
        </div>
      )}
      <div ref={frameRef} className={cn(frame, "relative")}>
        <div
          ref={(node) => {
            viewport.current = node
            follow.ref(node)
          }}
          role="log"
          aria-live="off"
          aria-label="Conversation with Community manager"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: the scrolling view needs focus to scroll by keyboard
          tabIndex={0}
          className={cn(
            "overflow-y-auto overscroll-contain rounded-xl p-4 outline-ring focus-visible:outline-2",
            height,
          )}
        >
          <Turn
            ask={ASK}
            text={stream.text}
            streaming={stream.streaming}
            render={render}
            seconds={seconds}
            startedAt={stream.startedAt}
          />
        </div>
        {!follow.pinned && (
          <JumpToEnd streaming={stream.streaming} onClick={jump} />
        )}
      </div>
    </LiveAnnouncer>
  )
}

const distanceToEnd = (node: HTMLElement) =>
  node.scrollHeight - node.scrollTop - node.clientHeight

function scrollUp(viewport: HTMLElement) {
  viewport.dispatchEvent(new WheelEvent("wheel", { deltaY: -400 }))
  viewport.scrollTop = 0
}

function touch(viewport: HTMLElement, type: string, clientY: number) {
  const point = new Touch({ identifier: 1, target: viewport, clientY })
  viewport.dispatchEvent(
    new TouchEvent(type, { bubbles: true, touches: [point] }),
  )
}

const polite = (canvasElement: HTMLElement) =>
  canvasElement.querySelector("[data-slot=live-region][data-priority=polite]")

/* Pinned to the end, the view follows the text; a selection made during the writing isn't lost. */
export const FollowingEnd: Story = {
  name: "Following the end",
  parameters: { width: 640, bare: true },
  render: (args) => (
    <LiveConversation
      text={FULL}
      step={7}
      height="h-[340px]"
      render={args.renderMarkdown}
      replay
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const viewport = canvas.getByRole("log")
    const first = await canvas.findByText("Here are the 3 captions:")
    await waitFor(
      () => expect(canvas.getAllByRole("listitem")).toHaveLength(2),
      { timeout: 4000 },
    )
    const range = document.createRange()
    range.selectNodeContents(first)
    window.getSelection()?.removeAllRanges()
    window.getSelection()?.addRange(range)
    await waitFor(
      () =>
        expect(viewport.scrollHeight).toBeGreaterThan(
          viewport.clientHeight + 80,
        ),
      { timeout: 4000 },
    )
    await expect(distanceToEnd(viewport)).toBeLessThanOrEqual(8)
    await expect(window.getSelection()?.toString()).toBe(
      "Here are the 3 captions:",
    )
    await expect(first.isConnected).toBe(true)
    window.getSelection()?.removeAllRanges()
    scrollUp(viewport)
    const jump = await canvas.findByRole("button", {
      name: "Go to the end. The agent is still writing.",
    })
    await userEvent.click(jump)
    await waitFor(() => expect(distanceToEnd(viewport)).toBeLessThanOrEqual(8))
    await waitFor(() =>
      expect(
        canvas.queryByRole("button", { name: /Go to the end/ }),
      ).toBeNull(),
    )
    await expect(viewport).toHaveFocus()
    await canvas.findByRole("button", { name: "Copy" }, { timeout: 8000 })
    await waitFor(() => expect(distanceToEnd(viewport)).toBeLessThanOrEqual(8))
    await waitFor(() =>
      expect(polite(canvasElement)).toHaveTextContent(
        "Reply ready: Here are the 3 captions.",
      ),
    )
    viewport.blur()
  },
}

/* Scrolling up unpins the view: the text keeps arriving below and the arrow shines. On touch,
   dragging the finger up when already at the end doesn't unpin. */
export const ScrolledUp: Story = {
  name: "Person scrolled up",
  parameters: { width: 360, bare: true },
  render: (args) => (
    <LiveConversation
      text={FULL}
      stopAt={upTo(FULL, "| Direct | 71 |")}
      step={6}
      height="h-[300px]"
      render={args.renderMarkdown}
      seconds={24}
    />
  ),
  play: async ({ canvas }) => {
    const viewport = canvas.getByRole("log")
    await waitFor(
      () => expect(canvas.getAllByRole("listitem")).toHaveLength(2),
      { timeout: 4000 },
    )
    await waitFor(() => expect(distanceToEnd(viewport)).toBeLessThanOrEqual(8))
    touch(viewport, "touchstart", 200)
    touch(viewport, "touchmove", 120)
    await waitFor(() => expect(distanceToEnd(viewport)).toBeLessThanOrEqual(8))
    await expect(
      canvas.queryByRole("button", { name: /Go to the end/ }),
    ).toBeNull()
    // The top is only far from the end once the text outgrows the view: on a slow machine, it may not have yet.
    await waitFor(
      () =>
        expect(viewport.scrollHeight - viewport.clientHeight).toBeGreaterThan(
          120,
        ),
      { timeout: 5000 },
    )
    viewport.focus()
    await userEvent.keyboard("{ArrowUp}")
    viewport.scrollTop = 0
    await expect(
      await canvas.findByRole("button", {
        name: "Go to the end. The agent is still writing.",
      }),
    ).toBeVisible()
    await waitFor(() => expect(canvas.getAllByRole("row")).toHaveLength(3), {
      timeout: 5000,
    })
    await expect(viewport.scrollTop).toBe(0)
    await expect(distanceToEnd(viewport)).toBeGreaterThan(100)
    viewport.blur()
  },
}
