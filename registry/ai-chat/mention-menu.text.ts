import { defineText } from "@/components/ui/kit-text"

import { formatCount } from "./chat-format"

const mentionMenuText = defineText({
  list: "Suggestions",
  hint: "Type to search campaigns, posts, files, agents and people",
  commands: "Commands",
  searching: "Searching…",
  failed: "The search failed.",
  retry: "Try again",
  retryHint: "The search failed. Enter tries again.",
  nothing: (query: string) => `Nothing found for “${query}”`,
  results: (count: number) =>
    `${formatCount(count, "result", "results")}. Use the arrow keys and Enter to choose.`,
  inserted: (name: string) => `Inserted: ${name}`,
})

export { mentionMenuText }
