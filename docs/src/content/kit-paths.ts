import type { Kit } from "./types"

const kitPaths: Record<Kit, string> = {
  general: "/components",
  "ai-chat": "/components/ai-chat",
  app: "/components/app",
  faces: "/components/faces",
}

export const kitHref = (kit: Kit) => kitPaths[kit]

export const entryHref = (kit: Kit, slug: string) => `${kitPaths[kit]}/${slug}`
