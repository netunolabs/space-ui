import { defineText } from "@/components/ui/kit-text"

const requestFrameText = defineText({
  back: "Back",
  waiting: "Waiting for approval",
  waitingFor: (name: string) => `Waiting for ${name}`,
  /* Goes before the time: "sent 2 h ago". */
  sent: "sent",
  remind: "Remind",
  reminded: "Reminder sent",
  /* For screen readers; without a name when nobody in particular decides. */
  remindedNews: (name?: string) =>
    name ? `Reminder sent to ${name}.` : "Reminder sent.",
  cancel: "Cancel request",
})

export { requestFrameText }
