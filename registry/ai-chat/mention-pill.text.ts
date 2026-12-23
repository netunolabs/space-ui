import { defineText } from "@/components/ui/kit-text"

const mentionPillText = defineText({
  agent: "Agent",
  campaign: "Campaign",
  post: "Post",
  file: "Brand file",
  person: "Person",
  conversation: "Conversation",
  postOn: (platform: string) => `Post on ${platform}`,
  active: "active",
  problem: "has a problem",
  paused: "paused",
  ended: "ended",
  removed: "No longer exists",
  /* Read by screen readers after the name, in parentheses. */
  removedNote: "no longer exists",
})

export { mentionPillText }
