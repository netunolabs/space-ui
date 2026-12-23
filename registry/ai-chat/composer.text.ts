import { defineText } from "@/components/ui/kit-text"

const composerText = defineText({
  collapse: "Collapse",
  drop: "Drop to attach",
  /* The file name a long paste gets when it becomes an attachment. */
  pastedFile: "Pasted text.txt",
})

export { composerText }
