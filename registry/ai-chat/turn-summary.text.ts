import { defineText } from "@/components/ui/kit-text"

const turnSummaryText = defineText({
  running: "Working",
  done: "Worked",
  loading: "Loading the details",
  loaded: "Details loaded",
  older: "Load earlier activity",
  loadingOlder: "Fetching earlier activity",
})

export { turnSummaryText }
