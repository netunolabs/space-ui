import { defineText } from "@/components/ui/kit-text"

const statusLabelText = defineText({
  draft: "Draft",
  queued: "Queued",
  "pending-approval": "Waiting for approval",
  approved: "Approved",
  scheduled: "Scheduled",
  published: "Published",
  live: "Running",
  paused: "Paused",
  failed: "Failed",
  "needs-you": "Needs you",
})

export { statusLabelText }
