import { defineText } from "@/components/ui/kit-text"

import { formatCount } from "./chat-format"

const reactionBarText = defineText({
  label: "Reactions",
  /* The name of each button; `aria-pressed` tells whether the person's own is in it. */
  reaction: (emoji: string, count: number) =>
    `${emoji}, ${formatCount(count, "reaction", "reactions")}`,
})

export { reactionBarText }
