import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "partial",
      title: "A cut result",
      description:
        '`partial` adds "Mostrando 4 de 7 linhas" to the footer, and `onShowAll` adds "Ver todos", here showing the rest. Once both go, the focus stays on the card. A `wrap` column breaks long text, such as a review. Taller than 288px, the result scrolls in a region named by `resultLabel`.',
    },
    {
      id: "retry",
      title: "When the read fails",
      description:
        'With `status="error"`, `reason` takes the place of the card and the verb goes to its failed form. The retry button is yours: here it runs the read again, the parameters show while it runs, and the result comes as a sentence.',
    },
    {
      id: "permission",
      title: "Waiting for a permission",
      description:
        '`waiting` keeps the row at full strength with the verb shining, until the person allows the read. `icon` covers a platform outside the list. `raw` adds "Ver dados brutos", which shows the JSON of the response.',
    },
  ],
  api: [
    {
      component: "PlatformQuery",
      description:
        "A work row for a read on a platform: its icon, a friendly verb and what was read. Open, it shows the parameters and the result in a card.",
      props: [
        {
          name: "verb",
          type: "string | { running: string; done: string; failed?: string }",
          required: true,
          description:
            'The friendly title in its tenses: "Consultando métricas no Meta Ads", "Consultou…", "Consultar…".',
        },
        {
          name: "object",
          type: "string",
          description:
            'What was read, after a dot: "Campanha Natal 2026, últimos 7 dias".',
        },
        {
          name: "platform",
          type: '"meta" | "google" | "instagram" | "tiktok" | "linkedin"',
          description:
            "Gives the platform's icon. Without it or `icon`, the row shows a tool icon.",
        },
        {
          name: "icon",
          type: "Icon",
          description: "A Tabler icon for a platform outside the list.",
        },
        {
          name: "status",
          type: '"running" | "done" | "error" | "stopped" | "waiting"',
          default: '"done"',
          description: "Where the read is.",
          values: [
            {
              name: "running",
              description: "Reading: the verb shines and the time runs.",
            },
            { name: "done", description: "Read, faded." },
            {
              name: "error",
              description: 'Failed: "falhou" in red, with the `reason` inside.',
            },
            { name: "stopped", description: 'Stopped: "interrompido".' },
            {
              name: "waiting",
              description:
                "Waits for the person's permission: full strength, the verb shines and the icon keeps its color.",
            },
          ],
        },
        {
          name: "startedAt",
          type: "string | number | Date",
          description: "When a running read started. The time shows from 2 s.",
        },
        {
          name: "duration",
          type: "number",
          description:
            "Seconds the read took, shown once it is no longer running.",
        },
        {
          name: "now",
          type: "string | number | Date",
          description:
            "A fixed clock for the running time, for tests and server rendering.",
        },
        {
          name: "params",
          type: "{ label: string; value: ReactNode }[]",
          description:
            "The parameters of the read, in a list of label and value at the top of the card.",
        },
        {
          name: "result",
          type: "ReactNode",
          description:
            "What came back: a `PlatformQueryTable` or a sentence, never the raw JSON.",
        },
        {
          name: "raw",
          type: "string",
          description:
            'The JSON of the response, behind "Ver dados brutos" in the footer.',
        },
        {
          name: "partial",
          type: "{ shown: number; total: number }",
          description:
            'A cut result: "Mostrando 10 de 148 linhas" in the footer.',
        },
        {
          name: "onShowAll",
          type: "() => void",
          description:
            'Adds "Ver todos" to the footer. Drop it once everything shows: if the button had the focus, the focus moves to the card.',
        },
        {
          name: "note",
          type: "ReactNode",
          description:
            'Text in the footer, such as "Atualizado às 14:32". After `partial`, it follows the count.',
        },
        {
          name: "resultLabel",
          type: "string",
          default: '"Resultado da consulta"',
          description:
            'The name of the card\'s scrolling region: "Resultado da consulta ao Meta Ads".',
        },
        {
          name: "reason",
          type: "ReactNode",
          description:
            "Why the read failed, in 13px lines that take the place of the card.",
        },
        {
          name: "title",
          type: "string",
          description:
            "The full sentence in the native tooltip, which matters when the line is cut. By default the verb, the object and the status word.",
        },
        {
          name: "open",
          type: "boolean",
          description:
            "Whether the parameters and the result show. With `onOpenChange`, your app opens the card.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "false",
          description:
            "Opens the card on the first render, such as for the read the reply quotes.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Gets the new state when the person toggles the card.",
        },
      ],
    },
    {
      component: "PlatformQueryTable",
      description:
        "The compact result: 28px rows, a recessed header and digits that line up. On a narrow screen it scrolls sideways, with a fade at the cut edge.",
      props: [
        {
          name: "columns",
          type: '{ key: string; label: string; align?: "start" | "end"; wrap?: boolean }[]',
          required: true,
          description:
            'The columns. `align: "end"` for numbers; `wrap` for long text in secondary ink, such as a comment.',
        },
        {
          name: "rows",
          type: "({ id: string } & Record<string, ReactNode>)[]",
          required: true,
          description:
            "One object per row, with a value for each column `key`.",
        },
        {
          name: "label",
          type: "string",
          default: '"Tabela"',
          description:
            'The name of the table when it scrolls sideways: "Tabela: conjuntos da campanha".',
        },
      ],
    },
  ],
  accessibility: [
    "With a card or a reason, the header is a `button` with `aria-expanded`, named by the verb, the object, the time in full and the status word. Enter or Space opens and closes it.",
    "The parameters are a description list (`dl`), so each value is read with its label.",
    'The table has column headers with `scope="col"`. When it scrolls sideways, and when the card is taller than 288px, the scroller becomes a named region with a tab stop, so the keyboard can scroll it.',
    '"Ver dados brutos" has `aria-expanded` and points to the JSON with `aria-controls` while it is open. When "Ver todos" goes away with the focus on it, the focus moves to the card.',
    'The platform icon is hidden from screen readers, so put the platform in the verb, as in "no Meta Ads". A failure is said in words, "falhou".',
  ],
}
