import { defineText } from "@/components/ui/kit-text"

const messageActionsText = defineText({
  more: "More actions",
  moreTip: "More",
  copyLink: "Copy message link",
  linkCopied: "Message link copied",
  quote: "Quote in the conversation",
  copyPlain: "Copy as plain text",
  copied: "Copied",
  copyFailed: "Couldn't copy",
  today: (time: string) => `Today, ${time}`,
})

export { messageActionsText }
