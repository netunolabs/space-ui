import type { AppEntry } from "../types"

export const shell: AppEntry[] = [
  {
    slug: "app-shell",
    name: "App shell",
    imports: ["AppShell", "AppShellMain"],
    registry: "app-shell",
    description:
      "The frame of an app: a menu on the left and the main area, flush with one shared border or inset as a rounded card.",
  },
  {
    slug: "title-bar",
    name: "Title bar",
    imports: ["TitleBar"],
    registry: "title-bar",
    description:
      "The top bar of a desktop window, with a centered title, room for the system's window buttons and a region that drags the window.",
  },
  {
    slug: "page-header",
    name: "Page header",
    imports: ["PageHeader"],
    registry: "page-header",
    description:
      "The 44px bar at the top of a page, with its icon, its name, a line about it and its buttons.",
  },
]
