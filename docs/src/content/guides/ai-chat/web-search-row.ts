import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "live-search",
      title: "While the agent searches",
      description:
        'With `status="running"` and `startedAt`, the verb shines in the present ("Pesquisando", "Abrindo") and the time runs. When the step ends, pass `status="done"` and the `duration` it took: the verb turns past and the line dims. Each click here moves to the next step.',
    },
    {
      id: "when-it-fails",
      title: "When a step does not finish",
      description:
        '`error` and `stopped` put the verb in the infinitive ("Abrir", "Pesquisar") with "falhou" in red or "interrompido" after it. An address that is not http(s) stays as plain text, so a `javascript:` or `ftp:` link from the model never becomes clickable.',
    },
    {
      id: "in-a-summary",
      title: "Many searches in a row",
      description:
        "Several searches and pages in a row go inside a `StepsSummary`, which counts them in one line and opens to show each one. Only the domains are links; the search terms are text.",
    },
  ],
  api: [
    {
      component: "WebSearch",
      description:
        "One static line for one search or one opened page, built on `WorkRow`. It has no detail to open: pass `query` for a search or `url` for a page, never both.",
      props: [
        {
          name: "query",
          type: "string",
          description:
            "The term the agent searched, shown between quotes in the verb's ink. Required when there is no `url`.",
        },
        {
          name: "url",
          type: "string",
          description:
            "The page the agent opened. The domain, without `www.`, becomes a link to a new tab and the path sits next to it as text. Required when there is no `query`.",
        },
        {
          name: "status",
          type: '"running" | "done" | "error" | "stopped"',
          default: '"done"',
          description: "Where the step is. The verb's tense follows it.",
          values: [
            {
              name: "running",
              description:
                '"Pesquisando" or "Abrindo", with shine, and the time running from `startedAt`.',
            },
            {
              name: "done",
              description:
                '"Pesquisou" or "Abriu", dimmed, with the `duration`.',
            },
            {
              name: "error",
              description:
                '"Pesquisar" or "Abrir" with "falhou" in red, for a search or page that failed.',
            },
            {
              name: "stopped",
              description:
                'The infinitive with "interrompido", for a step the person stopped.',
            },
          ],
        },
        {
          name: "startedAt",
          type: "Date | number | string",
          description:
            "When the step began. While `running`, the time runs from it every second, from 2 s on.",
        },
        {
          name: "duration",
          type: "number",
          description:
            "The seconds the step took, shown once it is no longer running. Under 2 s it is hidden.",
        },
        {
          name: "now",
          type: "Date | number | string",
          description:
            "A fixed current time for the running clock, for tests and server rendering. Without it the clock ticks on its own.",
        },
        {
          name: "className",
          type: "string",
          description:
            "Classes for the row. Other `div` attributes, such as `id` and `aria-*`, also go to the root.",
        },
      ],
    },
  ],
  accessibility: [
    "The line is static text, not a button: there is nothing to open, and Tab only stops on the page link.",
    'The page link opens in a new tab and says so to screen readers: its name is the domain followed by "(abre numa aba nova)".',
    "The state is never only color: the verb changes tense, and a failed or stopped step adds the word falhou or interrompido.",
    'The duration is a `time` element that screen readers hear in full, "12 segundos", while the screen shows "12 s".',
    "The full sentence, cut with an ellipsis when it does not fit, stays in the `title` of the text.",
    "The shine of a running verb stops with reduced motion and while the line is off screen.",
  ],
}
