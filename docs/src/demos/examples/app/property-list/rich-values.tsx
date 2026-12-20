import { StatusDot } from "@/components/ui/ai-chat/status-dot"
import { PropertyList } from "@/components/ui/app/property-list"

export default function PropertyListRichValues() {
  return (
    <PropertyList
      className="w-full max-w-xs"
      items={[
        {
          label: "State",
          value: (
            <span className="inline-flex items-center gap-1.5">
              <StatusDot tone="success" />
              Completed
            </span>
          ),
        },
        {
          label: "Cache",
          value: (
            <span className="inline-flex items-center gap-1.5">
              <StatusDot tone="warning" />
              Partial hit
            </span>
          ),
        },
        { label: "Model", value: "general-large", mono: true },
        { label: "Trace", value: "Off" },
      ]}
    />
  )
}
