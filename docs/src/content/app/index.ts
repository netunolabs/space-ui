import { bySlug } from "../demo-files"
import { findInSections, readiness, withShowcases } from "../sections"
import type { AppSection, Demo, DemoLoader } from "../types"
import { account } from "./account"
import { inspect } from "./inspect"
import { navigation } from "./navigation"
import { settings } from "./settings"
import { shell } from "./shell"

const sections: AppSection[] = [
  {
    id: "shell",
    title: "Shell",
    lead: "The frame every screen sits in: the menu, the main area and, in a desktop app, the window's top bar.",
    entries: shell,
  },
  {
    id: "navigation",
    title: "Navigation",
    lead: "The two kinds of main menu, an icon rail and a text sidebar, plus the switcher between workspaces.",
    entries: navigation,
  },
  {
    id: "account",
    title: "Account",
    lead: "Who is signed in and where they are working, one click from any screen.",
    entries: account,
  },
  {
    id: "settings",
    title: "Settings",
    lead: "The window where people change how the app works for them, and the rows and choices inside it.",
    entries: settings,
  },
  {
    id: "inspect",
    title: "Inspect",
    lead: "The panels of a developer tool that show what happened in a request, a job or an agent turn.",
    entries: inspect,
  },
]

// The Showcase of an app component is `demos/app/<slug>.tsx`, loaded when the page opens.
const showcases: Partial<Record<string, DemoLoader>> = bySlug(
  import.meta.glob<Demo>("../../demos/app/*.tsx", {
    query: "?demo",
    import: "default",
  }),
)

export const appSections = withShowcases(sections, showcases)

export const findAppEntry = (slug: string) => findInSections(appSections, slug)

export const { count: appCount, ready: appReady } = readiness(appSections)
