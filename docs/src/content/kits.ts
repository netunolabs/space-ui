import { chatReady, chatSections } from "./ai-chat"
import { appReady, appSections } from "./app"
import { facesReady, facesSections } from "./faces"
import { generalCount, generalSections } from "./general"
import type { Kit } from "./types"

type KitSection = {
  id: string
  title: string
  entries: { slug: string; name: string; shortName?: string }[]
}

export type KitModule = {
  kit: Kit
  title: string
  summary: string
  /** Components in the registry. */
  count: number
  sections: KitSection[]
}

/* The order of the modules everywhere: the sidebar, the docs home, the site and the demos. */
export const kitModules: KitModule[] = [
  {
    kit: "general",
    title: "General",
    summary: "The building blocks of any screen, from buttons to dialogs.",
    count: generalCount,
    sections: generalSections,
  },
  {
    kit: "app",
    title: "App",
    summary: "The frame around the work: menus, settings and inspectors.",
    count: appReady,
    sections: appSections,
  },
  {
    kit: "ai-chat",
    title: "AI Chat",
    summary: "Conversations with agents, from the message to the approval.",
    count: chatReady,
    sections: chatSections,
  },
  {
    kit: "faces",
    title: "Faces",
    summary: "A face for each agent, which shows what it is doing.",
    count: facesReady,
    sections: facesSections,
  },
]

export const componentCount = kitModules.reduce(
  (total, { count }) => total + count,
  0,
)
