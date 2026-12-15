import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "wide-table",
      title: "A wide table",
      description:
        '`wide` keeps every cell on one line, and `variant="framed"` gives the table a rounded frame with only row dividers. When the table no longer fits, it scrolls sideways and becomes a region named by `label` that Tab can reach. Here, with no `ConversationColumn` around it, it scrolls at once; inside one it first grows past the text, centered, up to 1000px.',
    },
    {
      id: "links",
      title: "Links from the model",
      description:
        "`ChatProseLink` opens links to other sites in a new tab, with the icon. Relative links and `mailto:` stay in the tab. `external={false}` keeps an absolute link to your own app in the tab.",
    },
    {
      id: "with-kit-components",
      title: "Kit blocks inside the reply",
      description:
        "Only raw markdown elements take the prose styles. A kit component, such as a `MentionPill` or a `CopyBlock`, keeps its own look inside `ChatProse`, so a reply can mix headings and lists with rich blocks.",
    },
  ],
  api: [
    {
      component: "ChatProse",
      description:
        "A `div` that styles the raw elements of a rendered reply: headings (`h5` and `h6` look like `h4`), paragraphs, lists, quotes, dividers, links, inline code, code blocks and tables. `ChatProseLink`, `ChatProsePre` and `ChatProseTable` drop the `node` prop react-markdown passes, so they fit its `components` as `a`, `pre` and `table`. For a link or button outside the prose, `textLink` gives a matching underline as a class.",
      props: [],
    },
    {
      component: "ChatProseLink",
      description:
        "The `a` of a reply. Its `href` goes through a check: only relative links and `http:`, `https:`, `mailto:` and `tel:` stay links.",
      props: [
        {
          name: "href",
          type: "string",
          description:
            "Where it goes. Any other protocol, such as `javascript:` or `file:`, turns the link into plain text, with no underline.",
        },
        {
          name: "external",
          type: "boolean",
          description:
            'Whether it opens in a new tab, with the icon and `rel="noopener noreferrer"`. By default, every `http(s)` link with a host, `//host` included, is external, and relative links are not.',
        },
        {
          name: "children",
          type: "ReactNode",
          description: "The link text.",
        },
      ],
    },
    {
      component: "ChatProseTable",
      description:
        "The `table` of a reply, in a box that scrolls sideways when the table does not fit.",
      props: [
        {
          name: "label",
          type: "string",
          default: '"Tabela"',
          description:
            'The name of the scrolling region, such as "Tabela: posts de dezembro". It is used only while the table scrolls.',
        },
        {
          name: "wide",
          type: "boolean",
          description:
            "Keeps cells on one line. The table stays in the column while it fits; otherwise it grows centered up to 1000px, as far as the column's `--chat-breakout` allows, and then scrolls.",
        },
        {
          name: "variant",
          type: '"grid" | "framed"',
          default: '"grid"',
          description: "How the table is drawn.",
          values: [
            {
              name: "grid",
              description:
                "Borders on every cell, as markdown tables usually look. For data the model wrote in the text.",
            },
            {
              name: "framed",
              description:
                "A rounded frame, only the row dividers, 13px text and the full width. For a data block that stands on its own.",
            },
          ],
        },
      ],
    },
    {
      component: "ChatProsePre",
      description:
        "The `pre` of a code block. It scrolls sideways on a long line instead of wrapping.",
      props: [
        {
          name: "label",
          type: "string",
          default: '"Código"',
          description:
            'The name of the scrolling region, such as "Código: link da bio com UTM". It is used only while the line scrolls.',
        },
      ],
    },
  ],
  accessibility: [
    "The prose keeps the semantic HTML of the reply, so headings, lists, quotes and table headers reach screen readers as such.",
    'A link that opens in a new tab says so: the icon is hidden from screen readers, and a visually hidden "(abre numa aba nova)" follows the text.',
    "A link with an unsafe protocol renders as plain text in a `span`, so screen readers do not announce it as a link and it has no Tab stop.",
    "A table or code block that scrolls becomes a `region` named by its `label`, with a Tab stop and a focus ring, so the keyboard can scroll it with the arrow keys. One that fits adds no Tab stop.",
    "The scroll region is measured again when the column changes width, so a table that starts to scroll gains its Tab stop.",
  ],
}
