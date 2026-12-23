import { defineText } from "@/components/ui/kit-text"

const workRowText = defineText({
  error: "failed",
  stopped: "interrupted",
  /* Between the verb and the time: "Thought for 4 s". */
  spent: "for",
})

export { workRowText }
