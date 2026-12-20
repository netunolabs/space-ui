import { bySlug } from "../demo-files"
import { findInSections, readiness, withShowcases } from "../sections"
import type { ChatSection, Demo, DemoLoader } from "../types"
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

// The Showcase of a chat component is `demos/ai-chat/<slug>.tsx`, loaded when the page opens.
const showcases: Partial<Record<string, DemoLoader>> = bySlug(
  import.meta.glob<Demo>("../../demos/ai-chat/*.tsx", {
    query: "?demo",
    import: "default",
  }),
)

export const chatSections = withShowcases(sections, showcases)

export const findChatEntry = (slug: string) =>
  findInSections(chatSections, slug)

export const { count: chatCount, ready: chatReady } = readiness(chatSections)
