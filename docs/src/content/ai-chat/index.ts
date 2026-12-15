import { bySlug } from "../demo-files"
import { inRegistry } from "../registry"
import type { ChatEntry, ChatSection, Demo, DemoLoader } from "../types"
import { agentWork } from "./agent-work"
import { composer } from "./composer"
import { foundations } from "./foundations"
import { layout } from "./layout"
import { media } from "./media"
import { messages } from "./messages"
import { requests } from "./requests"
import { states } from "./states"

const sections: ChatSection[] = [
  {
    id: "foundations",
    title: "Foundations",
    lead: "The pieces the other components are built from: avatars, icons, status, cards, time and announcements. Install them on their own to build something new in the same style.",
    entries: foundations,
  },
  { id: "layout", title: "Layout", entries: layout },
  { id: "messages", title: "Messages", entries: messages },
  { id: "agent-work", title: "Agent work", entries: agentWork },
  { id: "media", title: "Media", entries: media },
  { id: "requests", title: "Requests", entries: requests },
  { id: "composer", title: "Composer", entries: composer },
  { id: "states", title: "States", entries: states },
]

// O Showcase de um componente do chat é `demos/ai-chat/<slug>.tsx`, carregado quando a página abre.
const showcases: Partial<Record<string, DemoLoader>> = bySlug(
  import.meta.glob<Demo>("../../demos/ai-chat/*.tsx", {
    query: "?demo",
    import: "default",
  }),
)

export const chatSections: ChatSection[] = sections.map((section) => ({
  ...section,
  entries: section.entries.map((entry) => {
    const load = showcases[entry.slug]
    return load ? { ...entry, media: { kind: "demo", load } } : entry
  }),
}))

export function findChatEntry(
  slug: string,
): { entry: ChatEntry; section: ChatSection } | undefined {
  for (const section of chatSections) {
    const entry = section.entries.find((item) => item.slug === slug)
    if (entry) return { entry, section }
  }
  return undefined
}

const chatEntries = chatSections.flatMap((section) => section.entries)

export const chatCount = chatEntries.length

export const chatReady = chatEntries.filter((entry) =>
  inRegistry(entry.registry),
).length
