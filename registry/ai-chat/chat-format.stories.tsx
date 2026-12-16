import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"

import {
  formatClock,
  formatCompact,
  formatCount,
  formatCurrency,
  formatDate,
  formatDateRange,
  formatDay,
  formatDayTime,
  formatDuration,
  formatFullDate,
  formatMonth,
  formatNumber,
  formatPercent,
  formatRelative,
  formatTime,
  isExternalHref,
  isoDuration,
  parseAmount,
  safeHref,
} from "./chat-format"

const meta = {
  title: "AI Chat/Base/Formats",
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const NOW = new Date("2026-12-10T14:31:00-03:00")
const at = (iso: string) => new Date(`${iso}-03:00`)
const minutesAgo = (minutes: number) =>
  new Date(NOW.getTime() - minutes * 60_000)

type Example = { call: string; output: string; expected: string }
type Group = { title: string; rows: Example[] }

const row = (call: string, output: string, expected: string): Example => ({
  call,
  output,
  expected,
})

const examples: Group[] = [
  {
    title: "Numbers",
    rows: [
      row("formatCurrency(1234.56)", formatCurrency(1234.56), "$1,234.56"),
      row(
        "formatCurrency(400, { signed: true, cents: false })",
        formatCurrency(400, { signed: true, cents: false }),
        "+$400",
      ),
      row("formatPercent(2.4)", formatPercent(2.4), "2.4%"),
      row(
        "formatPercent(12, { signed: true })",
        formatPercent(12, { signed: true }),
        "+12%",
      ),
      row("formatNumber(1234)", formatNumber(1234), "1,234"),
      row("formatCompact(48200)", formatCompact(48_200), "48.2K"),
      row("formatCompact(1200000)", formatCompact(1_200_000), "1.2M"),
      row(
        'formatCount(1, "post", "posts")',
        formatCount(1, "post", "posts"),
        "1 post",
      ),
      row(
        'formatCount(6, "post", "posts")',
        formatCount(6, "post", "posts"),
        "6 posts",
      ),
      row(
        'formatCount(1320, "comment", "comments")',
        formatCount(1320, "comment", "comments"),
        "1,320 comments",
      ),
    ],
  },
  {
    title: "Typed amounts",
    rows: [
      row('parseAmount("1,200.50")', String(parseAmount("1,200.50")), "1200.5"),
      row('parseAmount("$400")', String(parseAmount("$400")), "400"),
      row('parseAmount("12.5%")', String(parseAmount("12.5%")), "12.5"),
      row('parseAmount("no amount")', String(parseAmount("no amount")), "NaN"),
    ],
  },
  {
    title: "Durations",
    rows: [
      row("formatDuration(4)", formatDuration(4), "4 s"),
      row("formatDuration(120)", formatDuration(120), "2 min"),
      row("formatDuration(80)", formatDuration(80), "1 min 20 s"),
      row("formatDuration(3900)", formatDuration(3900), "1 h 5 min"),
      row("formatDuration(0.85)", formatDuration(0.85), "850 ms"),
      row(
        'formatDuration(80, { style: "long" })',
        formatDuration(80, { style: "long" }),
        "1 minute and 20 seconds",
      ),
      row("isoDuration(80)", isoDuration(80), "PT1M20S"),
      row("formatClock(42)", formatClock(42), "0:42"),
      row("formatClock(725)", formatClock(725), "12:05"),
      row("formatClock(3909)", formatClock(3909), "1:05:09"),
    ],
  },
  {
    title: "Dates (now is Thu, Dec 10, 2026, 14:31 in Brasília)",
    rows: [
      row("formatTime(now)", formatTime(NOW), "14:31"),
      row("formatDate(now)", formatDate(NOW), "Dec 10"),
      row("formatDay(now)", formatDay(NOW), "Thu, Dec 10"),
      row(
        "formatDayTime(Fri, 18:00)",
        formatDayTime(at("2026-12-11T18:00")),
        "Fri, Dec 11, 18:00",
      ),
      row("formatMonth(now)", formatMonth(NOW), "December 2026"),
      row(
        "formatFullDate(now)",
        formatFullDate(NOW),
        "Thursday, December 10, 2026, 14:31",
      ),
      row(
        "formatDateRange(Dec 14, Dec 20)",
        formatDateRange(at("2026-12-14T00:00"), at("2026-12-20T23:59")),
        "Dec 14 – 20",
      ),
      row(
        "formatDateRange(Nov 28, Dec 3)",
        formatDateRange(at("2026-11-28T09:00"), at("2026-12-03T09:00")),
        "Nov 28 – Dec 3",
      ),
      row(
        "formatDateRange(Dec 28, Jan 3)",
        formatDateRange(at("2026-12-28T09:00"), at("2027-01-03T09:00")),
        "Dec 28 – Jan 3",
      ),
      row(
        'formatDateRange("2025-12-14", "2025-12-20", { now })',
        formatDateRange("2025-12-14", "2025-12-20", { now: NOW }),
        "Dec 14 – 20, 2025",
      ),
    ],
  },
  {
    title: "Relative (now is Thu, Dec 10, 14:31)",
    rows: [
      row(
        "formatRelative(20 s ago, now)",
        formatRelative(new Date(NOW.getTime() - 20_000), NOW),
        "now",
      ),
      row(
        "formatRelative(5 min ago, now)",
        formatRelative(minutesAgo(5), NOW),
        "5 min ago",
      ),
      row(
        "formatRelative(2 h ago, now)",
        formatRelative(minutesAgo(120), NOW),
        "2 h ago",
      ),
      row(
        "formatRelative(yesterday 14:31, now)",
        formatRelative(minutesAgo(24 * 60), NOW),
        "yesterday, 14:31",
      ),
      row(
        "formatRelative(Dec 3, now)",
        formatRelative(at("2026-12-03T10:00"), NOW),
        "Thu, Dec 3",
      ),
      row(
        "formatRelative(tomorrow 18:00, now)",
        formatRelative(at("2026-12-11T18:00"), NOW),
        "tomorrow at 18:00",
      ),
    ],
  },
]

const edges: Group[] = [
  {
    title: "Zero, negatives and negative zero",
    rows: [
      row("formatCurrency(0)", formatCurrency(0), "$0.00"),
      row("formatCurrency(-0)", formatCurrency(-0), "$0.00"),
      row("formatCurrency(-0.001)", formatCurrency(-0.001), "$0.00"),
      row("formatCurrency(-1200)", formatCurrency(-1200), "−$1,200.00"),
      row(
        "formatCurrency(-400, { signed: true, cents: false })",
        formatCurrency(-400, { signed: true, cents: false }),
        "−$400",
      ),
      row("formatPercent(-0.01)", formatPercent(-0.01), "0%"),
      row("formatNumber(-0.001)", formatNumber(-0.001), "0"),
      row(
        "formatNumber(-0.4, { signed: true })",
        formatNumber(-0.4, { signed: true }),
        "−0.4",
      ),
      row("formatCompact(-48200)", formatCompact(-48_200), "−48.2K"),
      row(
        "formatPercent(0, { signed: true })",
        formatPercent(0, { signed: true }),
        "0%",
      ),
      row(
        "formatPercent(-4, { signed: true })",
        formatPercent(-4, { signed: true }),
        "−4%",
      ),
      row('parseAmount("-50")', String(parseAmount("-50")), "50"),
      row('parseAmount("1.5")', String(parseAmount("1.5")), "1.5"),
    ],
  },
  {
    title: "Links that come from the model",
    rows: [
      row(
        'safeHref("https://trends.google.com/")',
        String(safeHref("https://trends.google.com/")),
        "https://trends.google.com/",
      ),
      row(
        'safeHref("/campaigns/holiday")',
        String(safeHref("/campaigns/holiday")),
        "/campaigns/holiday",
      ),
      row('safeHref("#source-1")', String(safeHref("#source-1")), "#source-1"),
      row(
        'safeHref("//trends.google.com/")',
        String(safeHref("//trends.google.com/")),
        "//trends.google.com/",
      ),
      row(
        'safeHref("javascript:alert(1)")',
        String(safeHref("javascript:alert(1)")),
        "undefined",
      ),
      row(
        'safeHref("JavaScript:alert(1)")',
        String(safeHref("JavaScript:alert(1)")),
        "undefined",
      ),
      row(
        'safeHref("vbscript:msgbox(1)")',
        String(safeHref("vbscript:msgbox(1)")),
        "undefined",
      ),
      row(
        'safeHref(" java\\tscript:alert(1)")',
        String(safeHref(" java\tscript:alert(1)")),
        "undefined",
      ),
      row(
        'safeHref("data:text/html,hi")',
        String(safeHref("data:text/html,hi")),
        "undefined",
      ),
      row(
        'isExternalHref("//trends.google.com/")',
        String(isExternalHref("//trends.google.com/")),
        "true",
      ),
      row(
        'isExternalHref("/\\\\trends.google.com/")',
        String(isExternalHref("/\\trends.google.com/")),
        "true",
      ),
      row(
        'isExternalHref("/campaigns/holiday")',
        String(isExternalHref("/campaigns/holiday")),
        "false",
      ),
      row(
        'isExternalHref("mailto:team@example.com")',
        String(isExternalHref("mailto:team@example.com")),
        "false",
      ),
    ],
  },
  {
    title: "Thousands and unit boundaries",
    rows: [
      row("formatNumber(999)", formatNumber(999), "999"),
      row("formatNumber(1000)", formatNumber(1000), "1,000"),
      row("formatNumber(1000000)", formatNumber(1_000_000), "1,000,000"),
      row("formatCompact(999)", formatCompact(999), "999"),
      row("formatCompact(1000)", formatCompact(1000), "1K"),
      row("formatCompact(1000000)", formatCompact(1_000_000), "1M"),
      row(
        'formatCount(0, "post", "posts")',
        formatCount(0, "post", "posts"),
        "0 posts",
      ),
      row("formatDuration(0)", formatDuration(0), "0 s"),
      row("formatDuration(59)", formatDuration(59), "59 s"),
      row("formatDuration(60)", formatDuration(60), "1 min"),
      row("formatDuration(3600)", formatDuration(3600), "1 h"),
      row("formatDuration(3660)", formatDuration(3660), "1 h 1 min"),
      row("formatClock(0)", formatClock(0), "0:00"),
    ],
  },
  {
    title: "Day changes, dates without a time and invalid dates",
    rows: [
      row(
        "formatRelative(23:59, 01:30 the next day)",
        formatRelative(at("2026-12-10T23:59"), at("2026-12-11T01:30")),
        "yesterday, 23:59",
      ),
      row(
        "formatRelative(Dec 3, 2025, now)",
        formatRelative(at("2025-12-03T10:00"), NOW),
        "Wed, Dec 3, 2025",
      ),
      row('formatDay("2026-12-10")', formatDay("2026-12-10"), "Thu, Dec 10"),
      row(
        'formatFullDate("2026-12-10")',
        formatFullDate("2026-12-10"),
        "Thursday, December 10, 2026",
      ),
      row(
        'formatRelative("2026-12-09", now)',
        formatRelative("2026-12-09", NOW),
        "yesterday",
      ),
      row('formatDay("not a date")', formatDay("not a date"), ""),
      row(
        "formatRelative(new Date(NaN), now)",
        formatRelative(new Date(Number.NaN), NOW),
        "",
      ),
    ],
  },
]

const plain = (text: string) => text.replace(/\u00a0/g, " ")

function Tables({ groups }: { groups: Group[] }) {
  return (
    <div className="grid max-w-3xl gap-6 text-sm">
      {groups.map((group) => (
        <table key={group.title} className="w-full border-collapse">
          <caption className="pb-2 text-left font-medium">
            {group.title}
          </caption>
          <thead>
            <tr className="text-left text-xs text-muted-foreground">
              <th className="border-b py-1.5 pr-4 font-normal">Call</th>
              <th className="border-b py-1.5 font-normal">Output</th>
            </tr>
          </thead>
          <tbody>
            {group.rows.map((example) => (
              <tr key={example.call} className="border-b border-border-subtle">
                <td className="py-1.5 pr-4 font-mono text-xs text-muted-foreground">
                  {example.call}
                </td>
                <td
                  className="py-1.5 tabular-nums"
                  data-output={example.output}
                  data-expected={example.expected}
                >
                  {example.output || (
                    <span className="text-faint-foreground">(empty)</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ))}
    </div>
  )
}

/* The expected text has regular spaces: the formatters use a non-breaking one between number and unit. */
async function checkOutputs(root: HTMLElement, groups: Group[]) {
  const cells = root.querySelectorAll<HTMLElement>("[data-expected]")
  await expect(cells.length).toBe(
    groups.reduce((total, group) => total + group.rows.length, 0),
  )
  for (const cell of cells)
    await expect(plain(cell.dataset.output ?? "")).toBe(cell.dataset.expected)
}

export const Examples: Story = {
  name: "Examples",
  render: () => <Tables groups={examples} />,
  play: ({ canvasElement }) => checkOutputs(canvasElement, examples),
}

/* No "−$0.00" in a delta, the minus is U+2212, and a bad date becomes empty text instead of taking the list down. */
export const EdgeCases: Story = {
  name: "Edge cases",
  render: () => <Tables groups={edges} />,
  play: ({ canvasElement }) => checkOutputs(canvasElement, edges),
}

/* The default time zone is Brasília; to show another one, pass `timeZone`. */
export const TimeZone: Story = {
  name: "Another time zone",
  render: () => (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
      <dt className="text-muted-foreground">Brasília</dt>
      <dd data-testid="brasilia">{formatTime(NOW)}</dd>
      <dt className="text-muted-foreground">Manaus</dt>
      <dd data-testid="manaus">
        {formatTime(NOW, { timeZone: "America/Manaus" })}
      </dd>
      <dt className="text-muted-foreground">Date without a time in Tokyo</dt>
      <dd data-testid="date-only">
        {formatDay("2026-12-10", { timeZone: "Asia/Tokyo" })}
      </dd>
    </dl>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId("brasilia")).toHaveTextContent("14:31")
    await expect(canvas.getByTestId("manaus")).toHaveTextContent("13:31")
    await expect(canvas.getByTestId("date-only")).toHaveTextContent(
      "Thu, Dec 10",
    )
  },
}
