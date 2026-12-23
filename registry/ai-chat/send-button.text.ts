import { defineText } from "@/components/ui/kit-text"

const sendButtonText = defineText({
  send: "Send",
  sendHint: "Send (Enter)",
  empty: "Write a message",
  sending: "Sending",
  sendingHint: "Sending…",
  stop: "Stop",
  uploading: "Send. Waiting for the attachments",
  uploadingHint: "Sending attachments…",
  queue: "Send when it finishes",
  /* `keys` is the shortcut that sends now, as the system writes it. */
  queueHint: (keys: string) =>
    `Send when it finishes (Enter) · ${keys} to send now`,
  afterRequestHint: "Send after you answer the request (Enter)",
  options: "More send options",
  now: "Send now to the running work",
  later: "Send later…",
  draft: "Save as draft",
})

export { sendButtonText }
