import type { Kit } from "./types"

const kitPaths: Record<Kit, string> = {
  general: "/components",
  "ai-chat": "/components/ai-chat",
  app: "/components/app",
}

export const kitHref = (kit: Kit) => kitPaths[kit]
