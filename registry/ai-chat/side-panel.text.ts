import { defineText } from "@/components/ui/kit-text"

const sidePanelText = defineText({
  panel: "Side panel",
  close: "Close panel",
  width: "Side panel width",
  widthValue: (percent: number) => `Panel at ${percent}% of the width`,
  empty: "Nothing open here",
  tabs: "Open in the panel",
})

export { sidePanelText }
