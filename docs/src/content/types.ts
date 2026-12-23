import type { ComponentType } from "react"

export type Priority = "essential" | "important" | "later"

export type Demo = { Component: ComponentType; code: string; file: string }

export type DemoLoader = () => Promise<Demo>

export type Media =
  | { kind: "gif"; src: string; alt: string }
  | { kind: "demo"; load: DemoLoader }

type EntryBase = {
  slug: string
  name: string
  /** For the sidebar, when `name` is too long for one line. */
  shortName?: string
  description: string
  /** What the page shows in the `import`, checked against the item's file by `just check-docs`. */
  imports: string[]
  media?: Media
}

export type GeneralSectionId =
  | "actions"
  | "fields"
  | "selection"
  | "overlays"
  | "feedback"
  | "layout"

export type GeneralEntry = EntryBase & { section: GeneralSectionId }

export type GeneralSection = {
  id: GeneralSectionId
  title: string
  lead: string
  entries: GeneralEntry[]
}

export type ChatEntry = EntryBase & {
  priority: Priority
  states: string[]
  example: string
  /** The name in `shadcn add`. Without it, or outside registry.json, the page shows the component as under construction. */
  registry?: string
}

export type ChatSection = {
  id: string
  title: string
  lead?: string
  entries: ChatEntry[]
}

export type AppEntry = EntryBase & {
  /** The name in `shadcn add`. Outside registry.json, the page shows the component as under construction. */
  registry: string
}

export type AppSection = {
  id: string
  title: string
  lead: string
  entries: AppEntry[]
}

export type FacesEntry = EntryBase & {
  /** The name in `shadcn add`. Outside registry.json, the page shows the component as under construction. */
  registry: string
}

export type FacesSection = {
  id: string
  title: string
  lead: string
  entries: FacesEntry[]
}

export type Kit = "general" | "ai-chat" | "app" | "faces"

export type GuideExample = {
  /** The file name in `docs/src/demos/examples/<slug>/<id>.tsx`. */
  id: string
  title: string
  description: string
}

export type GuideProp = {
  name: string
  type: string
  default?: string
  required?: boolean
  description: string
  /** The values of a choice prop, such as variants, with when to use each one. */
  values?: { name: string; description: string }[]
}

export type GuideComponent = {
  component: string
  description?: string
  /** `tokens`: a group of CSS variables from the setup, each checked in the file; `name` is the variable and `type`, the utility. */
  kind?: "tokens"
  /** `false` when the part doesn't pass attributes to an element: it renders a ready-made set or nothing. */
  attributes?: false
  props: GuideProp[]
}

export type Guide = {
  examples: GuideExample[]
  api: GuideComponent[]
  accessibility: string[]
}
