import { defineText } from "@/components/ui/kit-text"

import { formatNumber } from "./chat-format"

const scrollToBottomText = defineText({
  label: "Go to the latest message",
  /* On the button and, after a comma, in its name. */
  newCount: (count: number) => `${formatNumber(count)} new`,
})

export { scrollToBottomText }
