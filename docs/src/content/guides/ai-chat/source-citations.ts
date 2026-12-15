import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "account-data",
      title: "The account's own data",
      description:
        '`kind: "internal"` marks data from the account, which has no public link. With `onOpenSource`, its row in the list becomes a button and its card gets "Abrir no painel", and both call the app; here they fill a panel under the message, which takes the focus and gives it back to the button that opened it on close. `defaultOpen` starts the list open.',
    },
    {
      id: "offline-source",
      title: "A link that went down",
      description:
        '`offline` strikes the title and stops linking out. The card says the excerpt was read on the `readAt` date, the row says "Link fora do ar", and the number points to the row instead of the page.',
    },
    {
      id: "copy-with-sources",
      title: "Copy with sources",
      description:
        "`textWithSources` reads the reply with `[1]` in place of each number and the sources as footnotes. Passed as a function to the `text` of `AgentMessageActions`, it runs at the moment of the copy. A plain Cmd + C on a passage leaves the numbers out, since `AgentMessage` cleans what is copied from it. Paste in the field to see either.",
    },
  ],
  api: [
    {
      component: "Citations",
      attributes: false,
      description:
        "Holds the sources of one reply. It adds no wrapper, only a visually hidden live region after its children. The `CitationMarker`s in the text and the `CitationList` read from it.",
      props: [
        {
          name: "sources",
          type: "CitationSource[]",
          required: true,
          description:
            "The sources, in the order of their numbers: the first is number 1.",
        },
        {
          name: "pinned",
          type: "number | null",
          description:
            "The number whose card is pinned open, counting from 1, when the app controls it.",
        },
        {
          name: "defaultPinned",
          type: "number | null",
          default: "null",
          description: "The card pinned at first, when uncontrolled.",
        },
        {
          name: "onPinnedChange",
          type: "(number: number | null) => void",
          description:
            "Runs when a number is clicked to pin its card, and with `null` when the card is closed.",
        },
        {
          name: "onOpenSource",
          type: "(source: CitationSource, number: number) => void",
          description:
            'Opens an `internal` source in the app, such as a side panel. Without it, an internal source opens only through its `href`, as "Abrir".',
        },
        {
          name: "children",
          type: "ReactNode",
          required: true,
          description: "The message, with the markers and the list inside.",
        },
      ],
    },
    {
      component: "CitationMarker",
      description:
        "The small number after the sentence, which never wraps away from the word before it. Hover or focus for 300 ms opens the source card; a click pins it. Copying from an `AgentMessage` leaves the numbers and cards out.",
      props: [
        {
          name: "number",
          type: "number",
          required: true,
          description:
            "The source's number in `Citations`, counting from 1. With no source at that number, nothing renders.",
        },
        {
          name: "onClick",
          type: "MouseEventHandler<HTMLAnchorElement>",
          description:
            "Runs before the pin. Call `event.preventDefault()` to keep the card from pinning.",
        },
      ],
    },
    {
      component: "CitationList",
      attributes: false,
      description:
        'The "Fontes (n)" button at the end of the message, which opens the numbered list, one row per source. Pass it to the `sources` of `AgentMessage`.',
      props: [
        {
          name: "open",
          type: "boolean",
          description: "Whether the list is open, when the app controls it.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "false",
          description: "Whether it starts open, when uncontrolled.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean) => void",
          description: "Runs when the list opens or closes.",
        },
        {
          name: "className",
          type: "string",
          description:
            "Classes for the wrapper, such as `m-0` to drop its margins.",
        },
      ],
    },
    {
      component: "CitationSource",
      description: "The shape of each source in `sources`.",
      props: [
        {
          name: "kind",
          type: '"web" | "social" | "internal"',
          description:
            "Where it comes from. Without it, the source reads as `web`.",
          values: [
            {
              name: "web",
              description:
                "A web page, with a globe unless `icon` says otherwise.",
            },
            {
              name: "social",
              description:
                "A post or a profile. It shows like `web`, so pass the network's logo in `icon` and the reach in `metric`.",
            },
            {
              name: "internal",
              description:
                'Data from the account, with a database glyph and "dados da conta" in its name. It opens through `onOpenSource`.',
            },
          ],
        },
        {
          name: "site",
          type: "string",
          required: true,
          description:
            "The domain, profile or tool, as in the list: `trends.google.com`, `@belezaemcasa`.",
        },
        {
          name: "origin",
          type: "string",
          description:
            "The card's header when it differs from `site`, such as `Instagram · @belezaemcasa`.",
        },
        {
          name: "title",
          type: "string",
          required: true,
          description:
            "What the source is: the main line of the card, and of the row when there is no `summary`.",
        },
        {
          name: "summary",
          type: "string",
          description:
            "The list row's text when it differs from the title. By default, the title and the metric.",
        },
        {
          name: "metric",
          type: "string",
          description: "A reach number, such as `1,2 mi visualizações`.",
        },
        {
          name: "excerpt",
          type: "ReactNode",
          description:
            "The quoted passage, cut at three lines. Wrap the part that backs the sentence in `<mark>`.",
        },
        {
          name: "date",
          type: "string | number | Date",
          description: "When it was published, on the card and the row.",
        },
        {
          name: "href",
          type: "string",
          description:
            "The link. One to another site opens in a new tab; a `javascript:` or `data:` link is dropped.",
        },
        {
          name: "icon",
          type: "Icon",
          description: "A Tabler icon in place of the globe or the database.",
        },
        {
          name: "openLabel",
          type: "string",
          description:
            'The text of the card\'s link, such as "Abrir no Instagram". By default "Abrir", or "Abrir no painel" for an internal source opened by `onOpenSource`.',
        },
        {
          name: "offline",
          type: "boolean",
          description:
            "The link went down: the title is struck through and nothing links out.",
        },
        {
          name: "readAt",
          type: "string | number | Date",
          description:
            "When the excerpt of an `offline` source was read. Without it, the card uses `date`.",
        },
      ],
    },
    {
      component: "textWithSources",
      description:
        "Returns the text of a reply with `[n]` in place of each marker and a footnote per source at the end, for a copy action.",
      props: [
        {
          name: "root",
          type: "Element",
          required: true,
          description: "The element with the reply's text and its markers.",
        },
        {
          name: "sources",
          type: "CitationSource[]",
          required: true,
          description: "The same sources passed to `Citations`.",
        },
      ],
    },
  ],
  accessibility: [
    'Each number is a link named after its source, such as "Fonte 1: trends.google.com, Buscas por kit presente skincare", with "link fora do ar" when it went down.',
    'Keyboard focus opens the card like hover does, after 300 ms. Enter pins it, and a polite live region says "Fonte fixada".',
    'The card is a group named "Fonte 1". Pinned, it has a "Fechar a fonte" button that returns focus to the number; Escape or a click outside also closes it.',
    '"Fontes (n)" is a disclosure button with `aria-expanded`, and the sources are an ordered list. Links to other sites say "(abre numa aba nova)" to screen readers.',
    "The card's fade and the chevron's turn are off under reduced motion.",
  ],
}
