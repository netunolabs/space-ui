import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "period-change",
      title: "Changing the period",
      description:
        '`periods` sets the menu, and each `comparison` is how screen readers hear the change: "subiu 19% em relação à semana passada". While your app fetches the new numbers, `status="loading"` keeps the labels and pulses where the values go.',
    },
    {
      id: "stale-and-partial",
      title: "Partial and stale numbers",
      description:
        '`partial` warns that a network did not answer, and `onRetry` adds "Tentar de novo". Past 24 hours, `updatedAt` turns amber with a clock, and `onRefresh` adds "Atualizar"; `refreshing` shows "atualizando…" until the new time arrives.',
    },
    {
      id: "with-table",
      title: "With a breakdown table",
      description:
        "`table` adds a table under the numbers. Click a header to sort it: numbers go from largest to smallest first and text from A to Z. Without `onAsk`, each number is focusable and its tooltip shows the exact value and the `definition`.",
    },
  ],
  api: [
    {
      component: "MetricsBlock",
      description:
        "A card with the numbers of an account or campaign and their change against the previous period. From 480px of column, the numbers share one row and the time sits in the header; below that, two per row and the time moves to the footer.",
      props: [
        {
          name: "title",
          type: "string",
          required: true,
          description: "The account or campaign: `Campanha Natal 2026`.",
        },
        {
          name: "stats",
          type: "MetricStat[]",
          required: true,
          description: "The numbers, one cell each.",
        },
        {
          name: "platforms",
          type: '("meta" | "google" | "tiktok")[]',
          default: '["meta"]',
          description:
            "Where the numbers come from, as icons before the title.",
          values: [
            { name: "meta", description: "Meta Ads." },
            { name: "google", description: "Google Ads." },
            { name: "tiktok", description: "TikTok Ads." },
          ],
        },
        {
          name: "status",
          type: '"loading" | "ready" | "empty"',
          default: '"ready"',
          description: "What the body shows.",
          values: [
            {
              name: "loading",
              description:
                'Each label over a pulsing value, and "atualizando…" in place of the time.',
            },
            {
              name: "ready",
              description:
                "The numbers, with `partial` and `table` when given.",
            },
            {
              name: "empty",
              description:
                "`emptyMessage` and `emptyAction` in place of the numbers, as for a campaign that has not run yet.",
            },
          ],
        },
        {
          name: "periods",
          type: "MetricsPeriod[]",
          default: "last 7, 14 and 30 days, and this month",
          description:
            'The period menu, as `{ value, label, comparison }`. `comparison` finishes the spoken change: "em relação aos 7 dias anteriores".',
        },
        {
          name: "defaultPeriod",
          type: "string",
          description:
            "The `value` of the first period, when you do not control it. Without it, the first in `periods`.",
        },
        {
          name: "period",
          type: "string",
          description:
            "The `value` of the period on screen, controlled. Pair it with `onPeriodChange`.",
        },
        {
          name: "onPeriodChange",
          type: "(period: string) => void",
          description:
            "Called with the `value` picked in the menu. Fetch the numbers again from here.",
        },
        {
          name: "updatedAt",
          type: "string | number | Date",
          description:
            'When the numbers were read: "atualizado há 20 min". Past 24 hours it turns amber with a clock.',
        },
        {
          name: "now",
          type: "string | number | Date",
          description:
            "The current time for that. Without it, the browser's clock, checked every minute.",
        },
        {
          name: "refreshing",
          type: "boolean",
          description:
            'Shows "atualizando…" in place of the time. Without it, it follows `status="loading"`.',
        },
        {
          name: "onRefresh",
          type: "() => void",
          description: 'Adds "Atualizar" next to a time older than 24 hours.',
        },
        {
          name: "partial",
          type: "ReactNode",
          description:
            "An amber warning under the header, such as `Não veio o Google Ads · os números abaixo são só do Meta Ads`.",
        },
        {
          name: "onRetry",
          type: "() => void",
          description: 'Adds "Tentar de novo" to the `partial` warning.',
        },
        {
          name: "emptyMessage",
          type: "ReactNode",
          description: 'What the body says when `status="empty"`.',
        },
        {
          name: "emptyAction",
          type: "{ label: string; onClick: () => void }",
          description: "A button under `emptyMessage`.",
        },
        {
          name: "table",
          type: "MetricsTableProps",
          description: "A sortable table under the numbers, shown when ready.",
        },
        {
          name: "link",
          type: "{ label: string; href: string }",
          description:
            "A link in the footer to the ads manager, such as `Abrir no Meta Ads`. It opens in a new tab.",
        },
        {
          name: "onAsk",
          type: "(question: string) => void",
          description:
            "Turns each number with a `question` into a button that sends it, such as `Por que o CPA subiu?`.",
        },
        {
          name: "className",
          type: "string",
          description: "Classes for the card.",
        },
      ],
    },
    {
      component: "MetricStat",
      description: "The shape of each item in `stats`.",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
          description: "The name of the number: `CPA`.",
        },
        {
          name: "value",
          type: "number",
          required: true,
          description: "The number for the period, unformatted.",
        },
        {
          name: "previous",
          type: "number",
          description:
            "The number for the previous period. It gives the change and goes in the tooltip. From 0, the change reads as where it started, such as `antes R$ 0`.",
        },
        {
          name: "kind",
          type: '"currency" | "currency-cents" | "compact" | "number" | "percent"',
          default: '"number"',
          description: "How the value is written.",
          values: [
            { name: "currency", description: "Reais without cents: R$ 8.420." },
            {
              name: "currency-cents",
              description: "Reais with cents: R$ 23,40.",
            },
            { name: "compact", description: "Three digits: 412 mil, 1,2 mi." },
            { name: "number", description: "Up to one decimal: 3,1." },
            {
              name: "percent",
              description: "Already in percent: `1.9` reads 1,9%.",
            },
          ],
        },
        {
          name: "better",
          type: '"up" | "down"',
          description:
            'Which way is good. The change turns green or red and says "melhor" or "pior". Without it, the change is neutral.',
          values: [
            { name: "up", description: "Going up is good, as for reach." },
            { name: "down", description: "Going down is good, as for CPA." },
          ],
        },
        {
          name: "change",
          type: '"percent" | "absolute"',
          default: '"percent"',
          description: "How the change is written.",
          values: [
            { name: "percent", description: "The percentage: `+12%`." },
            {
              name: "absolute",
              description: "The difference, as for a ROAS: `−0,4`.",
            },
          ],
        },
        {
          name: "unit",
          type: "string",
          description:
            "A unit screen readers hear after the value, such as `pessoas`. It is not shown.",
        },
        {
          name: "exact",
          type: "string",
          description:
            "The exact number in the tooltip, such as `R$ 23,40 por compra`. Without it, the value unrounded.",
        },
        {
          name: "definition",
          type: "string",
          description: "A line in the tooltip that explains the number.",
        },
        {
          name: "trend",
          type: "number[]",
          description:
            "The points of a small line next to the value, from 480px of column.",
        },
        {
          name: "question",
          type: "string",
          description: "What a click on the number sends to `onAsk`.",
        },
      ],
    },
    {
      component: "MetricsTableProps",
      description: "The shape of `table`.",
      props: [
        {
          name: "caption",
          type: "string",
          required: true,
          description:
            "Names the table for screen readers, followed by the current order: `…, ordenados por CPA, do maior para o menor`.",
        },
        {
          name: "columns",
          type: '{ id: string; label: string; kind?: MetricKind | "integer" }[]',
          required: true,
          description:
            "The columns. With `kind`, a column is numeric: aligned right, formatted and sorted as numbers. `integer` writes whole numbers.",
        },
        {
          name: "rows",
          type: "{ id: string; cells: Record<string, string | number> }[]",
          required: true,
          description:
            "The rows, with `cells` keyed by column `id`. A missing cell shows — and stays last in both orders.",
        },
        {
          name: "defaultSort",
          type: '{ column: string; direction: "ascending" | "descending" } | null',
          default: "null",
          description: "The first order, when you do not control it.",
        },
        {
          name: "sort",
          type: '{ column: string; direction: "ascending" | "descending" } | null',
          description: "The order, controlled. Pair it with `onSortChange`.",
        },
        {
          name: "onSortChange",
          type: "(sort: MetricsSort | null) => void",
          description: "Called when a header is clicked.",
        },
      ],
    },
  ],
  accessibility: [
    'Each number is one Tab stop named by a single sentence: "CPA R$ 23,40, subiu 12% em relação aos 7 dias anteriores, pior". The label, value and change on screen are hidden from screen readers, so nothing is read twice.',
    "With `onAsk` and a `question`, the number is a button. Without them, it is a focusable group. Either way, the tooltip with the exact value opens on keyboard focus.",
    'Color is never the only sign: the change has an arrow and the words "melhor" or "pior", and a stale time has a clock icon.',
    'While loading, the numbers are a busy group named "Carregando métricas".',
    'The platform icons are images named "Meta Ads", "Google Ads" or "TikTok Ads", and the period menu button reads "Período: Últimos 7 dias".',
    "Table headers are buttons, and `aria-sort` marks the sorted column. The hidden caption says the current order.",
    'When "Atualizar", "Tentar de novo" or the empty action leaves because your app started refreshing or sent a new `updatedAt`, focus stays on the card instead of falling to the page.',
  ],
}
