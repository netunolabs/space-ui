import { PropertyList } from "@/components/ui/app/property-list"
import { TimingWaterfall } from "@/components/ui/app/timing-waterfall"

export default function TimingWaterfallFailedRequest() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <TimingWaterfall
        total={5120}
        totalLabel="Request"
        lanes={[
          {
            id: "request",
            label: "Request",
            marks: [
              { id: "queue", label: "Queue", at: 84, tone: "neutral" },
              { id: "connect", label: "Connect", at: 210 },
              { id: "retry", label: "Retry", at: 2100, tone: "warning" },
              { id: "timeout", label: "Timeout", at: 5120, tone: "danger" },
            ],
          },
        ]}
      />
      <PropertyList
        items={[
          { label: "Error", value: "upstream_timeout", mono: true },
          { label: "Attempts", value: "2 of 2" },
        ]}
      />
    </div>
  )
}
