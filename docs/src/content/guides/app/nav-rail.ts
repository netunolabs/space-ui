import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "switch-views",
      title: "Views that switch in place",
      description:
        "Without `href`, an item is a button: pass `onClick` and move `current` yourself, such as in a desktop app with no URLs. The page header next to the rail is 44px too, so the logo lines up with its title.",
    },
    {
      id: "badges",
      title: "Something new in a section",
      description:
        "`badge` puts a gray dot in the item's corner, the same gray as a sidebar row's `unread` dot, and `badgeLabel` says what it means to a screen reader, such as the unread count. Opening the section clears it here.",
    },
    {
      id: "shortcuts",
      title: "A key for each section",
      description:
        "`shortcut` shows the keys in the tooltip and sets `aria-keyshortcuts`. It doesn't bind them: register them with `registerShortcut` from the ui-sdk.",
    },
    {
      id: "with-account",
      title: "The account at the bottom",
      description:
        "`NavRailFooter` takes the last items, such as Help, and then the account menu with its avatar trigger.",
    },
  ],
  api: [
    {
      component: "NavRail",
      description:
        "The `nav` on the left edge: 52px wide, on the rail's gray, and the full height of its parent. It keeps its width when the page beside it shrinks. Its right edge is `--rail-border`: no line in light, a faint one in dark.",
      props: [
        {
          name: "aria-label",
          type: "string",
          default: '"Main"',
          description:
            "The landmark's name. Change it when the page has another `nav`, such as a sidebar.",
        },
      ],
    },
    {
      component: "NavRailHeader",
      description:
        "The logo row, 44px tall like the page headers, so the logo lines up with their titles. Give a logo without text an `sr-only` name.",
      props: [],
    },
    {
      component: "NavRailContent",
      description:
        "The sections from the top, 7px apart. It takes the free height and scrolls without a scrollbar when they don't fit, while the logo and the footer stay put.",
      props: [],
    },
    {
      component: "NavRailFooter",
      description:
        "Pinned to the bottom, 12px from the edge: the last items, 6px apart, and then the account trigger.",
      props: [],
    },
    {
      component: "NavRailItem",
      description:
        "A 36px square with an icon. Hover and the current item share a soft Aurora tint, and the icon goes from `--rail-icon` to `--icon`. The label opens in a tooltip on the right.",
      props: [
        {
          name: "icon",
          type: "ReactNode",
          required: true,
          description:
            "Usually a filled Tabler icon. An svg without a `size-*` class gets 18px; give it a class to tune one that looks bigger or smaller than the rest.",
        },
        {
          name: "label",
          type: "string",
          required: true,
          description: "The tooltip text and the item's accessible name.",
        },
        {
          name: "current",
          type: "boolean",
          default: "false",
          description:
            'The section that is open: sets `aria-current="page"` and the tint.',
        },
        {
          name: "href",
          type: "string",
          description:
            "Renders an `a`. Without `href` or `render`, the item is a `button`: pass `onClick`.",
        },
        {
          name: "render",
          type: "ReactElement | (props) => ReactElement",
          description:
            "Your router's link in place of the `a`, such as `<Link />`. It gets `href`, the classes and the tooltip's props, so it has to spread them on its `a`.",
        },
        {
          name: "badge",
          type: "boolean",
          default: "false",
          description:
            "A gray dot in the top right corner, for something new in the section, like the unread dot of a sidebar row.",
        },
        {
          name: "badgeLabel",
          type: "string",
          default: '"New activity"',
          description:
            'What the dot means, added to the accessible name: "Conversations, 3 unread".',
        },
        {
          name: "shortcut",
          type: "string",
          description:
            'Keys shown in the tooltip, such as `"mod+1"`, and set in `aria-keyshortcuts`. It doesn\'t bind them.',
        },
      ],
    },
  ],
  accessibility: [
    'The rail is a `nav` landmark named "Main" by default, so screen reader users can jump to it from anywhere.',
    "Each item is named by its tooltip, which is in the page from the start, so the icon alone never reaches the screen reader.",
    'The open section has `aria-current="page"`: screen readers announce it as the current page, and the tint shows it.',
    'The badge is only color: `badgeLabel` joins the name, so the item reads as "Inbox, 3 unread".',
    "Tab goes through the items in order and opens each tooltip on focus; Escape closes it and leaves focus on the item. The focus ring is the kit's, with a gap in the rail's gray.",
    "With many sections the content scrolls, and an item that gets keyboard focus scrolls into view.",
  ],
}
