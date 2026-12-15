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
  title: "AI Chat/Base/Formatos",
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
    title: "Números",
    rows: [
      row("formatCurrency(1234.56)", formatCurrency(1234.56), "R$ 1.234,56"),
      row(
        "formatCurrency(400, { signed: true, cents: false })",
        formatCurrency(400, { signed: true, cents: false }),
        "+R$ 400",
      ),
      row("formatPercent(2.4)", formatPercent(2.4), "2,4%"),
      row(
        "formatPercent(12, { signed: true })",
        formatPercent(12, { signed: true }),
        "+12%",
      ),
      row("formatNumber(1234)", formatNumber(1234), "1.234"),
      row("formatCompact(48200)", formatCompact(48_200), "48,2 mil"),
      row("formatCompact(1200000)", formatCompact(1_200_000), "1,2 mi"),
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
        'formatCount(1320, "comentário", "comentários")',
        formatCount(1320, "comentário", "comentários"),
        "1.320 comentários",
      ),
    ],
  },
  {
    title: "Valores digitados",
    rows: [
      row('parseAmount("1.200,50")', String(parseAmount("1.200,50")), "1200.5"),
      row('parseAmount("R$ 400")', String(parseAmount("R$ 400")), "400"),
      row('parseAmount("12,5%")', String(parseAmount("12,5%")), "12.5"),
      row('parseAmount("sem valor")', String(parseAmount("sem valor")), "NaN"),
    ],
  },
  {
    title: "Durações",
    rows: [
      row("formatDuration(4)", formatDuration(4), "4 s"),
      row("formatDuration(120)", formatDuration(120), "2 min"),
      row("formatDuration(80)", formatDuration(80), "1 min 20 s"),
      row("formatDuration(3900)", formatDuration(3900), "1 h 5 min"),
      row("formatDuration(0.85)", formatDuration(0.85), "850 ms"),
      row(
        'formatDuration(80, { style: "long" })',
        formatDuration(80, { style: "long" }),
        "1 minuto e 20 segundos",
      ),
      row("isoDuration(80)", isoDuration(80), "PT1M20S"),
      row("formatClock(42)", formatClock(42), "0:42"),
      row("formatClock(725)", formatClock(725), "12:05"),
      row("formatClock(3909)", formatClock(3909), "1:05:09"),
    ],
  },
  {
    title: "Datas (agora é qui, 10 dez de 2026, 14:31 em Brasília)",
    rows: [
      row("formatTime(agora)", formatTime(NOW), "14:31"),
      row("formatDate(agora)", formatDate(NOW), "10 dez"),
      row("formatDay(agora)", formatDay(NOW), "qui, 10 dez"),
      row(
        "formatDayTime(sex, 18:00)",
        formatDayTime(at("2026-12-11T18:00")),
        "sex, 11 dez, 18:00",
      ),
      row("formatMonth(agora)", formatMonth(NOW), "dezembro de 2026"),
      row(
        "formatFullDate(agora)",
        formatFullDate(NOW),
        "quinta-feira, 10 de dezembro de 2026, 14:31",
      ),
      row(
        "formatDateRange(14 dez, 20 dez)",
        formatDateRange(at("2026-12-14T00:00"), at("2026-12-20T23:59")),
        "14 a 20 dez",
      ),
      row(
        "formatDateRange(28 nov, 3 dez)",
        formatDateRange(at("2026-11-28T09:00"), at("2026-12-03T09:00")),
        "28 nov a 3 dez",
      ),
      row(
        "formatDateRange(28 dez, 3 jan)",
        formatDateRange(at("2026-12-28T09:00"), at("2027-01-03T09:00")),
        "28 dez a 3 jan",
      ),
      row(
        'formatDateRange("2025-12-14", "2025-12-20", { now })',
        formatDateRange("2025-12-14", "2025-12-20", { now: NOW }),
        "14 a 20 dez de 2025",
      ),
    ],
  },
  {
    title: "Relativo (agora é qui, 10 dez, 14:31)",
    rows: [
      row(
        "formatRelative(há 20 s, agora)",
        formatRelative(new Date(NOW.getTime() - 20_000), NOW),
        "agora",
      ),
      row(
        "formatRelative(há 5 min, agora)",
        formatRelative(minutesAgo(5), NOW),
        "há 5 min",
      ),
      row(
        "formatRelative(há 2 h, agora)",
        formatRelative(minutesAgo(120), NOW),
        "há 2 h",
      ),
      row(
        "formatRelative(ontem 14:31, agora)",
        formatRelative(minutesAgo(24 * 60), NOW),
        "ontem, 14:31",
      ),
      row(
        "formatRelative(3 dez, agora)",
        formatRelative(at("2026-12-03T10:00"), NOW),
        "qui, 3 dez",
      ),
      row(
        "formatRelative(amanhã 18:00, agora)",
        formatRelative(at("2026-12-11T18:00"), NOW),
        "amanhã às 18:00",
      ),
    ],
  },
]

const edges: Group[] = [
  {
    title: "Zero, negativos e o zero negativo",
    rows: [
      row("formatCurrency(0)", formatCurrency(0), "R$ 0,00"),
      row("formatCurrency(-0)", formatCurrency(-0), "R$ 0,00"),
      row("formatCurrency(-0.001)", formatCurrency(-0.001), "R$ 0,00"),
      row("formatCurrency(-1200)", formatCurrency(-1200), "−R$ 1.200,00"),
      row(
        "formatCurrency(-400, { signed: true, cents: false })",
        formatCurrency(-400, { signed: true, cents: false }),
        "−R$ 400",
      ),
      row("formatPercent(-0.01)", formatPercent(-0.01), "0%"),
      row("formatNumber(-0.001)", formatNumber(-0.001), "0"),
      row(
        "formatNumber(-0.4, { signed: true })",
        formatNumber(-0.4, { signed: true }),
        "−0,4",
      ),
      row("formatCompact(-48200)", formatCompact(-48_200), "−48,2 mil"),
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
      row('parseAmount("1.5")', String(parseAmount("1.5")), "15"),
    ],
  },
  {
    title: "Links que vêm do modelo",
    rows: [
      row(
        'safeHref("https://trends.google.com/")',
        String(safeHref("https://trends.google.com/")),
        "https://trends.google.com/",
      ),
      row(
        'safeHref("/campanhas/natal")',
        String(safeHref("/campanhas/natal")),
        "/campanhas/natal",
      ),
      row('safeHref("#fonte-1")', String(safeHref("#fonte-1")), "#fonte-1"),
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
        'safeHref("data:text/html,oi")',
        String(safeHref("data:text/html,oi")),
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
        'isExternalHref("/campanhas/natal")',
        String(isExternalHref("/campanhas/natal")),
        "false",
      ),
      row(
        'isExternalHref("mailto:time@exemplo.com")',
        String(isExternalHref("mailto:time@exemplo.com")),
        "false",
      ),
    ],
  },
  {
    title: "Fronteiras de milhar e de unidade",
    rows: [
      row("formatNumber(999)", formatNumber(999), "999"),
      row("formatNumber(1000)", formatNumber(1000), "1.000"),
      row("formatNumber(1000000)", formatNumber(1_000_000), "1.000.000"),
      row("formatCompact(999)", formatCompact(999), "999"),
      row("formatCompact(1000)", formatCompact(1000), "1 mil"),
      row("formatCompact(1000000)", formatCompact(1_000_000), "1 mi"),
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
    title: "Viradas, data sem hora e data inválida",
    rows: [
      row(
        "formatRelative(23:59, 01:30 do dia seguinte)",
        formatRelative(at("2026-12-10T23:59"), at("2026-12-11T01:30")),
        "ontem, 23:59",
      ),
      row(
        "formatRelative(3 dez de 2025, agora)",
        formatRelative(at("2025-12-03T10:00"), NOW),
        "qua, 3 dez de 2025",
      ),
      row('formatDay("2026-12-10")', formatDay("2026-12-10"), "qui, 10 dez"),
      row(
        'formatFullDate("2026-12-10")',
        formatFullDate("2026-12-10"),
        "quinta-feira, 10 de dezembro de 2026",
      ),
      row(
        'formatRelative("2026-12-09", agora)',
        formatRelative("2026-12-09", NOW),
        "ontem",
      ),
      row('formatDay("não é data")', formatDay("não é data"), ""),
      row(
        "formatRelative(new Date(NaN), agora)",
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
              <th className="border-b py-1.5 pr-4 font-normal">Chamada</th>
              <th className="border-b py-1.5 font-normal">Saída</th>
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
                    <span className="text-faint-foreground">(vazio)</span>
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

/* O esperado tem espaços comuns: o Intl usa o não separável entre número e unidade. */
async function checkOutputs(root: HTMLElement, groups: Group[]) {
  const cells = root.querySelectorAll<HTMLElement>("[data-expected]")
  await expect(cells.length).toBe(
    groups.reduce((total, group) => total + group.rows.length, 0),
  )
  for (const cell of cells)
    await expect(plain(cell.dataset.output ?? "")).toBe(cell.dataset.expected)
}

export const Examples: Story = {
  name: "Exemplos",
  render: () => <Tables groups={examples} />,
  play: ({ canvasElement }) => checkOutputs(canvasElement, examples),
}

/* Nada de "−R$ 0,00" num delta, o menos é o U+2212 e uma data ruim vira texto vazio em vez de derrubar a lista. */
export const EdgeCases: Story = {
  name: "Casos de borda",
  render: () => <Tables groups={edges} />,
  play: ({ canvasElement }) => checkOutputs(canvasElement, edges),
}

/* O fuso padrão é o de Brasília; quem mostra outro passa o `timeZone`. */
export const TimeZone: Story = {
  name: "Outro fuso",
  render: () => (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
      <dt className="text-muted-foreground">Brasília</dt>
      <dd data-testid="brasilia">{formatTime(NOW)}</dd>
      <dt className="text-muted-foreground">Manaus</dt>
      <dd data-testid="manaus">
        {formatTime(NOW, { timeZone: "America/Manaus" })}
      </dd>
      <dt className="text-muted-foreground">Data sem hora em Tóquio</dt>
      <dd data-testid="date-only">
        {formatDay("2026-12-10", { timeZone: "Asia/Tokyo" })}
      </dd>
    </dl>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId("brasilia")).toHaveTextContent("14:31")
    await expect(canvas.getByTestId("manaus")).toHaveTextContent("13:31")
    await expect(canvas.getByTestId("date-only")).toHaveTextContent(
      "qui, 10 dez",
    )
  },
}
