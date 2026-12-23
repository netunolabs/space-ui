import { defineText } from "@/components/ui/kit-text"

import { formatCount } from "./chat-format"

const composerAttachmentsText = defineText({
  open: (name: string) => `Open ${name}`,
  remove: (name: string) => `Remove ${name}`,
  removed: (name: string) => `${name} removed`,
  undo: "Undo",
  sending: "Sending",
  attached: (name: string) => `${name} attached`,
  ready: (count: number) => `${count} attachments ready`,
  count: (count: number) => formatCount(count, "attachment", "attachments"),
  countSending: (count: number) => `${count} sending`,
})

export { composerAttachmentsText }
