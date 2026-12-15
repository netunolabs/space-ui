import type { Guide } from "../types"

export const guide: Guide = {
  examples: [
    {
      id: "icons",
      title: "Icons and text",
      description:
        "A Tabler icon inside a key gets 12px on its own. Hide the icon with `aria-hidden` and give the key a name in `sr-only` when it has no text. Keys that are alternatives stay apart: `KbdGroup` is for keys pressed together.",
    },
    {
      id: "inverse",
      title: "On a dark surface",
      description:
        'The `inverse` variant is for surfaces in the foreground color, such as a tooltip or a dark toast. `TooltipShortcut` already renders it from the tooltip\'s `shortcut`, as "⌘." or "Ctrl+.".',
    },
  ],
  api: [
    {
      component: "Kbd",
      description: "Renders a `kbd`: 20px tall, 12px text at weight 400.",
      props: [
        {
          name: "variant",
          type: '"default" | "inverse"',
          default: '"default"',
          description: "The colors of the key.",
          values: [
            {
              name: "default",
              description: "On the page and on cards, in the faint text color.",
            },
            {
              name: "inverse",
              description:
                "On surfaces in the foreground color, such as the tooltip.",
            },
          ],
        },
      ],
    },
    {
      component: "KbdGroup",
      description:
        "Wraps the keys of one combination in another `kbd`, as HTML marks up a key sequence, with 4px between them.",
      props: [],
    },
  ],
  accessibility: [
    "`Kbd` renders the native `kbd` element, and `KbdGroup` nests the keys of a combination inside another `kbd`.",
    "Screen readers read symbols such as ⌘, ⇧ and ↵ poorly or not at all: hide the glyph with `aria-hidden` and add the name of the key in `sr-only`, as the showcase does.",
    "Showing a key does not make it a shortcut: register it in your app and put it in `aria-keyshortcuts` on the control it triggers.",
  ],
}
