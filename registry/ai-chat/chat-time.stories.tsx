import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { expect, waitFor } from "storybook/test"

import {
  calendarDayDiff,
  DEFAULT_TIME_ZONE,
  formatBytes,
  formatDayMonthLong,
  formatMonthName,
  formatRelative,
  formatWeekday,
  formatWeekdayDay,
} from "./chat-format"
import { ChatTime, Duration, ElapsedTime } from "./chat-time"
import { type FileKind, fileKind, fileKindIcon } from "./file-kind"

const NOW = new Date("2026-12-10T14:31:00-03:00")
const ago = (seconds: number) => new Date(NOW.getTime() - seconds * 1000)

const meta = {
  title: "AI Chat/Base/Time",
  component: ChatTime,
  tags: ["autodocs"],
  args: { date: NOW, format: "time" },
  argTypes: {
    format: {
      control: "select",
      options: ["time", "day", "day-time", "relative"],
    },
  },
} satisfies Meta<typeof ChatTime>

export default meta
type Story = StoryObj<typeof meta>

/* The `title` gives the full date; the `dateTime`, the exact instant. */
export const Time: Story = {
  name: "Time",
  play: async ({ canvasElement }) => {
    const time = canvasElement.querySelector("time")
    await expect(time).toHaveTextContent("14:31")
    await expect(time).toHaveAttribute("dateTime", "2026-12-10T17:31:00.000Z")
    await expect(time).toHaveAttribute(
      "title",
      "Thursday, December 10, 2026, 14:31",
    )
  },
}

export const Day: Story = {
  name: "Day",
  args: { format: "day" },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("time")).toHaveTextContent(
      "Thu, Dec 10",
    )
  },
}

/* Schedules and deadlines: "Fri, Dec 11, 18:00". */
export const DayTime: Story = {
  name: "Day and time",
  args: { date: new Date("2026-12-11T18:00:00-03:00"), format: "day-time" },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("time")).toHaveTextContent(
      "Fri, Dec 11, 18:00",
    )
  },
}

/* A date without a time, like the DatePicker's, is a calendar day: it doesn't slip to the previous day. */
export const DateOnly: Story = {
  name: "Date without a time",
  args: { date: "2026-12-10", format: "day" },
  play: async ({ canvasElement }) => {
    const time = canvasElement.querySelector("time")
    await expect(time).toHaveTextContent("Thu, Dec 10")
    await expect(time).toHaveAttribute("dateTime", "2026-12-10")
    await expect(time).toHaveAttribute("title", "Thursday, December 10, 2026")
  },
}

/* A bad `createdAt` doesn't break the list: the time disappears and the rest stays. */
export const InvalidDate: Story = {
  name: "Invalid date",
  render: () => (
    <p className="flex items-center gap-1 text-sm" data-testid="meta">
      <span className="font-medium">@carol.lima</span>
      <ChatTime date="not a date" />
    </p>
  ),
  play: async ({ canvas }) => {
    const meta = canvas.getByTestId("meta")
    await expect(meta.querySelector("time")).toBeNull()
    await expect(meta).toHaveTextContent("@carol.lima")
  },
}

const relative = [
  { label: "20 seconds ago", date: ago(20), expected: "now" },
  { label: "5 minutes ago", date: ago(5 * 60), expected: "5 min ago" },
  { label: "2 hours ago", date: ago(2 * 3600), expected: "2 h ago" },
  { label: "Yesterday", date: ago(24 * 3600), expected: "yesterday, 14:31" },
  { label: "Last week", date: ago(7 * 24 * 3600), expected: "Thu, Dec 3" },
]

export const Relative: Story = {
  name: "Relative",
  render: () => (
    <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-2 text-sm">
      {relative.map((item) => (
        <React.Fragment key={item.label}>
          <dt className="text-muted-foreground">{item.label}</dt>
          <dd data-expected={item.expected}>
            <ChatTime date={item.date} format="relative" now={NOW} />
          </dd>
        </React.Fragment>
      ))}
    </dl>
  ),
  play: async ({ canvasElement }) => {
    for (const cell of canvasElement.querySelectorAll<HTMLElement>(
      "[data-expected]",
    ))
      await expect(cell).toHaveTextContent(cell.dataset.expected ?? "")
  },
}

/* In metadata, as in the request: "@carol.lima · 20 min ago". */
export const InMeta: Story = {
  name: "In metadata",
  render: () => (
    <p className="flex items-center gap-1 text-sm">
      <span className="font-medium">@carol.lima</span>
      <span aria-hidden="true" className="text-faint-foreground">
        ·
      </span>
      <ChatTime date={ago(20 * 60)} format="relative" now={NOW} />
    </p>
  ),
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector("time")).toHaveTextContent(
      "20 min ago",
    )
  },
}

/* Running time: it started 17 s ago and counts by itself every second. */
export const Elapsed: Story = {
  name: "Running time",
  render: function Render() {
    const [startedAt] = React.useState(() => Date.now() - 17_000)
    return (
      <p className="text-sm text-muted-foreground">
        Generating a 15 s video for Reels{" "}
        <ElapsedTime startedAt={startedAt} className="text-faint-foreground" />
      </p>
    )
  },
  play: async ({ canvasElement }) => {
    const time = canvasElement.querySelector("time")
    await expect(time).toHaveTextContent(/1[78] s/)
    await waitFor(() => expect(time).toHaveTextContent(/1[89] s/), {
      timeout: 2500,
    })
    await expect(time?.querySelector(".sr-only")).toHaveTextContent(
      /1[89] seconds/,
    )
  },
}

/* With the injected clock the number stays still: good for stories and tests. */
export const ElapsedInjected: Story = {
  name: "Time with an injected clock",
  render: () => (
    <p className="text-sm text-muted-foreground">
      Working for <ElapsedTime startedAt={ago(72)} now={NOW} />
    </p>
  ),
  play: async ({ canvasElement }) => {
    const time = canvasElement.querySelector("time")
    await expect(time).toHaveTextContent("1 min 12 s")
    await expect(time).toHaveAttribute("dateTime", "PT1M12S")
    await expect(time?.querySelector(".sr-only")).toHaveTextContent(
      "1 minute and 12 seconds",
    )
  },
}

/* An invalid start or clock doesn't show zero seconds or bypass `min`: the time disappears, as with an invalid date, and doesn't count. */
export const ElapsedInvalid: Story = {
  name: "Time with an invalid start",
  render: () => (
    <ul className="grid gap-1 text-sm text-muted-foreground">
      <li data-testid="start">
        Generating video <ElapsedTime startedAt="not a date" now={NOW} />
      </li>
      <li data-testid="clock">
        Reading comments <ElapsedTime startedAt={ago(30)} now="not a date" />
      </li>
      <li data-testid="minimum">
        Opening the image library{" "}
        <ElapsedTime startedAt="not a date" now={NOW} min={2} />
      </li>
      <li data-testid="live">
        Publishing the carousel <ElapsedTime startedAt="not a date" />
      </li>
    </ul>
  ),
  play: async ({ canvas }) => {
    for (const id of ["start", "clock", "minimum", "live"])
      await expect(canvas.getByTestId(id).querySelector("time")).toBeNull()
  },
}

/* The server HTML hydrates 20 s later: running and relative time only show on the client, so they never diverge from the server. */
export const Hydrated: Story = {
  name: "Hydrated after the server",
  render: () => <p data-testid="ssr" className="flex gap-2 text-sm" />,
  play: async ({ canvas }) => {
    const realNow = Date.now
    const start = realNow()
    let shift = 0
    Date.now = () => realNow() + shift
    const tree = (
      <>
        <ElapsedTime startedAt={start - 12_000} />
        <ChatTime date={start - 50_000} format="relative" />
      </>
    )
    const host = canvas.getByTestId("ssr")
    host.innerHTML = renderToString(tree)
    shift = 20_000
    const errors: unknown[] = []
    const root = hydrateRoot(host, tree, {
      onRecoverableError: (error) => errors.push(error),
    })
    try {
      await waitFor(() =>
        expect(
          host.querySelector("[data-slot=elapsed-time]"),
        ).toHaveTextContent(/3[2-4] s/),
      )
      await expect(
        host.querySelector("[data-slot=chat-time]"),
      ).toHaveTextContent("1 min ago")
      await expect(errors).toEqual([])
    } finally {
      Date.now = realNow
      root.unmount()
    }
  },
}

/* The duration of a finished step; with `min`, anything too short disappears. */
export const StaticDuration: Story = {
  name: "Duration",
  render: () => (
    <ul className="grid gap-1 text-sm text-muted-foreground">
      <li>
        Read 48 comments{" "}
        <Duration seconds={3} className="text-faint-foreground" />
      </li>
      <li>
        Checked Meta Ads{" "}
        <Duration seconds={88} className="text-faint-foreground" />
      </li>
      <li data-testid="short">
        Opened the image library <Duration seconds={1} min={2} />
      </li>
    </ul>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("1 min 28 s")).toBeVisible()
    await expect(canvas.getByTestId("short").querySelector("time")).toBeNull()
  },
}

/* A calculation that gives NaN or infinity (a missing start, a division by zero) disappears, like ElapsedTime with an invalid date, instead of "0 s". */
export const DurationInvalid: Story = {
  name: "Invalid duration",
  render: () => (
    <ul className="grid gap-1 text-sm text-muted-foreground">
      <li data-testid="nan">
        Checked Meta Ads <Duration seconds={Number.NaN} />
      </li>
      <li data-testid="clock">
        Voice message <Duration seconds={Number.NaN} format="clock" />
      </li>
      <li data-testid="infinite">
        Generated the video <Duration seconds={Number.POSITIVE_INFINITY} />
      </li>
    </ul>
  ),
  play: async ({ canvas }) => {
    for (const id of ["nan", "clock", "infinite"])
      await expect(canvas.getByTestId(id).querySelector("time")).toBeNull()
  },
}

/* The media clock: the screen shows "0:42", the screen reader hears "42 seconds". */
export const Clock: Story = {
  name: "Duration as a clock",
  render: () => (
    <p className="flex items-center gap-2 text-sm text-muted-foreground">
      Voice message
      <Duration
        seconds={42}
        format="clock"
        className="text-xs text-faint-foreground"
      />
    </p>
  ),
  play: async ({ canvasElement }) => {
    const time = canvasElement.querySelector("time")
    await expect(time?.querySelector("[aria-hidden]")).toHaveTextContent("0:42")
    await expect(time?.querySelector(".sr-only")).toHaveTextContent(
      "42 seconds",
    )
    await expect(time).toHaveAttribute("dateTime", "PT42S")
  },
}

const TZ = "America/Sao_Paulo"
const SP = { timeZone: TZ }
const THU = new Date("2026-12-17T12:00:00-03:00")
const SAT = new Date("2026-12-12T09:00:00-03:00")
const LATE = new Date("2026-12-11T01:30:00Z")

const formats = [
  ["formatWeekday(Thu 17)", formatWeekday(THU, "short", SP), "Thu"],
  ['formatWeekday(Thu 17, "long")', formatWeekday(THU, "long", SP), "Thursday"],
  ['formatWeekday(Sat 12, "long")', formatWeekday(SAT, "long", SP), "Saturday"],
  ["formatWeekdayDay(Thu 17)", formatWeekdayDay(THU, "short", SP), "Thu 17"],
  [
    'formatWeekdayDay(Thu 17, "long")',
    formatWeekdayDay(THU, "long", SP),
    "Thursday, 17",
  ],
  ['formatMonthName("2026-11-03")', formatMonthName("2026-11-03"), "November"],
  [
    'formatDayMonthLong("2027-01-01")',
    formatDayMonthLong("2027-01-01"),
    "January 1",
  ],
  [
    'formatDayMonthLong("2026-12-24")',
    formatDayMonthLong("2026-12-24"),
    "December 24",
  ],
  ["formatBytes(245760)", formatBytes(245_760), "240 KB"],
  ["formatBytes(1258291)", formatBytes(1_258_291), "1.2 MB"],
  ["formatBytes(512)", formatBytes(512), "512 B"],
  [
    "formatRelative(yesterday 18:05, now)",
    formatRelative(new Date("2026-12-09T18:05:00-03:00"), NOW, SP),
    "yesterday, 18:05",
  ],
  [
    "calendarDayDiff(now, yesterday 23:59)",
    String(calendarDayDiff(NOW, new Date("2026-12-09T23:59:00-03:00"), TZ)),
    "1",
  ],
  [
    "calendarDayDiff(01:30 UTC on Dec 11, now)",
    String(calendarDayDiff(LATE, NOW, TZ)),
    "0",
  ],
  [
    'calendarDayDiff(01:30 UTC on Dec 11, now, "UTC")',
    String(calendarDayDiff(LATE, NOW, "UTC")),
    "1",
  ],
  ["DEFAULT_TIME_ZONE", DEFAULT_TIME_ZONE, TZ],
] as const

const files: { name: string; type?: string; size: number; kind: FileKind }[] = [
  { name: "november-report.pdf", size: 245_760, kind: "pdf" },
  { name: "holiday-kit-metrics.xlsx", size: 1_258_291, kind: "sheet" },
  { name: "comments.csv", type: "text/plain", size: 18_432, kind: "sheet" },
  { name: "script", type: "text/plain", size: 2_048, kind: "text" },
  { name: "behind-the-scenes.mov", size: 31_457_280, kind: "video" },
  { name: "voiceover.m4a", size: 2_516_582, kind: "audio" },
  { name: "holiday-kit-cover.png", size: 421_888, kind: "image" },
  { name: "holiday-photos.zip", size: 12_582_912, kind: "archive" },
  { name: "proposal.key", size: 8_388_608, kind: "other" },
]

const plainText = (text: string) => text.replace(/\u00a0/g, " ")

const cell = "border-b border-border-subtle py-1.5 pr-4"

function FormatTable() {
  return (
    <table className="w-full max-w-2xl border-collapse text-sm">
      <caption className="pb-2 text-left font-medium">
        Dates, bytes and days (time zone {TZ})
      </caption>
      <tbody>
        {formats.map(([call, output, expected]) => (
          <tr key={call}>
            <td className={`${cell} font-mono text-xs text-muted-foreground`}>
              {call}
            </td>
            <td
              className={`${cell} tabular-nums`}
              data-output={output}
              data-expected={expected}
            >
              {output}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function FileTable() {
  return (
    <table className="w-full max-w-2xl border-collapse text-sm">
      <caption className="pb-2 text-left font-medium">File types</caption>
      <tbody>
        {files.map((file) => {
          const kind = fileKind(file)
          const Glyph = fileKindIcon(kind)
          return (
            <tr key={file.name} data-file={file.name}>
              <td className={cell}>
                <span className="flex items-center gap-1.5">
                  <Glyph
                    aria-hidden="true"
                    stroke={1.75}
                    className="size-4 shrink-0 text-icon"
                  />
                  {file.name}
                </span>
              </td>
              <td className={cell} data-kind={kind} data-expected={file.kind}>
                {kind}
              </td>
              <td className={`${cell} text-right tabular-nums`}>
                {formatBytes(file.size)}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

/* The chat-format formats, with a fixed date and the Brasília time zone; the unit's space is non-breaking. */
export const Formats: Story = {
  name: "Formats",
  render: () => (
    <div className="grid gap-6">
      <FormatTable />
      <FileTable />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const outputs = canvasElement.querySelectorAll<HTMLElement>("[data-output]")
    await expect(outputs).toHaveLength(formats.length)
    for (const output of outputs)
      await expect(plainText(output.dataset.output ?? "")).toBe(
        output.dataset.expected,
      )
    await expect(formatBytes(245_760)).toBe("240\u00a0KB")
    const kinds = canvasElement.querySelectorAll<HTMLElement>("[data-kind]")
    await expect(kinds).toHaveLength(files.length)
    for (const kind of kinds)
      await expect(kind.dataset.kind).toBe(kind.dataset.expected)
    const pdf = canvasElement.querySelector(
      "[data-file='november-report.pdf'] svg",
    )
    await expect(pdf).toHaveClass("tabler-icon-file-type-pdf")
    await expect(fileKindIcon("other")).not.toBe(fileKindIcon("pdf"))
  },
}
