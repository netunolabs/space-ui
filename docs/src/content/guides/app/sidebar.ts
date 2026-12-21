import type { Guide } from "../../types"

export const guide: Guide = {
  examples: [
    {
      id: "conversations",
      title: "A page's own list",
      description:
        'The `page` variant beside a list of conversations: two `SidebarAction` rows on top, then a Favorites and a Conversations group that close from their labels. `shortcut="mod+k"` shows the keys on the Search row, and `useShortcut` registers them. Opening a conversation clears its dot. The colored hashtag square of a channel is composed here from `agentHueStyle` and a Tabler icon.',
    },
    {
      id: "main-menu",
      title: "The app's main menu",
      description:
        "The `nav` variant on the sidebar gray: a `WorkspaceSwitcher` in the header, links with a Tabler icon and a count in `end`, a group of agents and, at the bottom, Settings and the `AccountMenu` row.",
    },
    {
      id: "router-link",
      title: "With your router's link",
      description:
        "`render` swaps the `<a>` for your router's link, which receives `href`, `data-slot` and the row's classes. Here a small link calls `go` and leaves ⌘-click and middle-click to the browser.",
    },
    {
      id: "empty-group",
      title: "A group that starts empty",
      description:
        "`action` puts an `IconAction` at the end of the label row, and `emptyLabel` takes the place of the list until the first item exists. These rows have no `href`, so they are buttons, as in a desktop app with no addresses.",
    },
  ],
  api: [
    {
      component: "Sidebar",
      description:
        "The column with the menu, a `<nav>` 256px wide in both variants. It fills the height of its parent and keeps its width; `className` changes it, such as `w-full` on a phone.",
      props: [
        {
          name: "variant",
          type: '"nav" | "page"',
          default: '"nav"',
          description: "Which kind of menu it is.",
          values: [
            {
              name: "nav",
              description:
                "The app's main menu, on the `--sidebar` gray, with a workspace in the header and the account in the footer.",
            },
            {
              name: "page",
              description:
                "A page's own list, such as the conversations, on the page background, with a title in the header.",
            },
          ],
        },
        {
          name: "aria-label",
          type: "string",
          description:
            "The landmark's name. Without it, the `SidebarTitle` inside names it; a sidebar with no title needs one.",
        },
      ],
    },
    {
      component: "SidebarHeader",
      description:
        "The 44px top row with a bottom border, as tall as the page header beside it so that the two lines meet. It holds the `SidebarTitle`, a `WorkspaceSwitcher` or an `IconAction`.",
      props: [],
    },
    {
      component: "SidebarTitle",
      description:
        "The header's title, an `h2` that truncates. It also names the sidebar's landmark.",
      props: [
        {
          name: "render",
          type: "ReactElement | (props) => ReactElement",
          description:
            "Another heading in place of the `h2`, such as `<h1 />` when the list is the page.",
        },
      ],
    },
    {
      component: "SidebarContent",
      description:
        "The part that scrolls, between the header and the footer. Rows sit 3px apart and groups 10px apart.",
      props: [],
    },
    {
      component: "SidebarFooter",
      description:
        "The bottom part, with a top border, that stays in place while the content scrolls: Settings, Help or the account row.",
      props: [],
    },
    {
      component: "SidebarGroup",
      description:
        "A labeled list of rows. Inside it, each `SidebarItem` and `SidebarAction` becomes a list item.",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
          description:
            "The small muted title above the rows, which also names the group.",
        },
        {
          name: "action",
          type: "ReactNode",
          description:
            "A button at the end of the label row, such as an `IconAction` that adds an item.",
        },
        {
          name: "collapsible",
          type: "boolean",
          default: "false",
          description:
            "The label becomes a button that opens and closes the group. Its arrow shows on hover, on focus, on touch screens and while closed.",
        },
        {
          name: "defaultOpen",
          type: "boolean",
          default: "true",
          description: "Whether a collapsible group starts open.",
        },
        {
          name: "open",
          type: "boolean",
          description:
            "Whether a collapsible group is open, to control it. Pair it with `onOpenChange`.",
        },
        {
          name: "onOpenChange",
          type: "(open: boolean, details) => void",
          description: "Runs when a collapsible group wants to open or close.",
        },
        {
          name: "emptyLabel",
          type: "ReactNode",
          description:
            "Shown in place of the list when `children` is empty, such as an empty array. A fragment or a component counts as a row, even one that renders nothing. Without it, an empty group shows only its label.",
        },
      ],
    },
    {
      component: "SidebarItem",
      description:
        "A 26px row that opens something: a link, or a button when it has no `href`. It takes the props of an `<a>`, such as `onClick`.",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
          description: "The row's text. A long one ends in an ellipsis.",
        },
        {
          name: "href",
          type: "string",
          description:
            "Where the row goes. Without `href` or `render`, the row is a `<button>`.",
        },
        {
          name: "icon",
          type: "ReactNode",
          description:
            "The 16px box before the label: an `AgentAvatar` or `PersonAvatar` at size 16, or a Tabler icon. An svg without a `size-*` class gets 16px. It is hidden from screen readers.",
        },
        {
          name: "current",
          type: "boolean",
          default: "false",
          description:
            'The page that is open: `aria-current="page"`, a darker tint and semibold text.',
        },
        {
          name: "unread",
          type: "boolean",
          default: "false",
          description:
            "A small gray dot at the end of the row, for something new to read.",
        },
        {
          name: "unreadLabel",
          type: "string",
          default: '"unread"',
          description:
            'What a screen reader hears after the name while `unread` is on, such as "3 unread".',
        },
        {
          name: "end",
          type: "ReactNode",
          description:
            "After the label, in muted text: a count or a `Kbd`. It is part of the row's name.",
        },
        {
          name: "render",
          type: "ReactElement | (props) => ReactElement",
          description:
            "Another element in place of the `<a>`, such as your router's link. It receives `href`, `data-slot` and the row's props.",
        },
      ],
    },
    {
      component: "SidebarAction",
      description:
        "A button row with the same shape as an item, for Search or New conversation. It takes the props of a `<button>`, such as `onClick`.",
      props: [
        {
          name: "label",
          type: "string",
          required: true,
          description: "The button's text and name.",
        },
        {
          name: "icon",
          type: "ReactNode",
          description: "The 16px box before the label, like an item's.",
        },
        {
          name: "shortcut",
          type: "string",
          description:
            'Keys such as `"mod+k"`, shown in a `Kbd` at the end (⌘K on a Mac, Ctrl+K elsewhere) and in `aria-keyshortcuts`. It doesn\'t register the key: do that with `useShortcut`. The `Kbd` hides on touch screens.',
        },
      ],
    },
  ],
  accessibility: [
    "Both variants are a navigation landmark, so an app with a rail and a page list has two: each takes its name from the `SidebarTitle`, or from `aria-label` when there is no title.",
    'Each group is a `role="group"` named by its label, with a list inside: screen readers announce the group and how many rows it has.',
    'The current row has `aria-current="page"`. For sighted users, semibold text marks it along with the tint, so color is not the only cue.',
    'The unread dot is only color: `unreadLabel` is read after the name, such as "Design review, 3 unread". A count in `end` is read too.',
    "A collapsible group's label is a button with `aria-expanded`. Closed, its rows leave the page, so Tab skips them.",
    "The shortcut's `Kbd` is hidden from screen readers, and the row announces the keys through `aria-keyshortcuts`.",
    "Every row has a pointer cursor and a focus ring drawn inside it, so the sidebar's edge never clips it.",
  ],
}
