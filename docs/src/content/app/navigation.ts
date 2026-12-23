import type { AppEntry } from "../types"

export const navigation: AppEntry[] = [
  {
    slug: "nav-rail",
    name: "Nav rail",
    imports: [
      "NavRail",
      "NavRailHeader",
      "NavRailContent",
      "NavRailFooter",
      "NavRailItem",
    ],
    registry: "nav-rail",
    description:
      "The narrow icon menu on the left edge, with the logo on top, the sections below it and the account at the bottom.",
  },
  {
    slug: "sidebar",
    name: "Sidebar",
    imports: [
      "Sidebar",
      "SidebarHeader",
      "SidebarTitle",
      "SidebarContent",
      "SidebarFooter",
      "SidebarGroup",
      "SidebarItem",
      "SidebarAction",
    ],
    registry: "sidebar",
    description:
      "The text menu, as the app's main menu or as a page's own list, with groups, links, unread dots and action rows.",
  },
  {
    slug: "workspace-switcher",
    name: "Workspace switcher",
    imports: ["WorkspaceSwitcher"],
    registry: "workspace-switcher",
    description:
      "A trigger with the current workspace that opens a menu to pick another one, with a status for each and your own actions below.",
  },
  {
    slug: "item-list",
    name: "Item list",
    imports: ["ItemList", "ItemRow"],
    registry: "item-list",
    description:
      "Rows that each open something, with buttons that act without opening, such as an inbox of what waits for the person.",
  },
]
