import { defineText } from "@/components/ui/kit-text"

const requestBannerText = defineText({
  show: "Show details",
  hide: "Hide details",
  hasError: "has an error",
  region: (label: string) => `${label}: details, scrollable`,
})

export { requestBannerText }
